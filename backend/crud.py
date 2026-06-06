from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
import models
import schemas

# --- Product CRUD ---
def get_product(db: Session, product_id: int):
    return db.query(models.Product).filter(models.Product.id == product_id).first()

def get_product_by_sku(db: Session, sku: str):
    return db.query(models.Product).filter(models.Product.sku == sku).first()

def get_products(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Product).offset(skip).limit(limit).all()

def create_product(db: Session, product: schemas.ProductCreate):
    # Rule: Unique product SKUs
    db_product = get_product_by_sku(db, sku=product.sku)
    if db_product:
        raise ValueError(f"Product SKU '{product.sku}' is already registered.")
    
    new_product = models.Product(
        sku=product.sku,
        name=product.name,
        description=product.description,
        price=product.price,
        stock=product.stock
    )
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product

def update_product(db: Session, product_id: int, product_update: schemas.ProductUpdate):
    db_product = get_product(db, product_id)
    if not db_product:
        raise ValueError("Product not found.")
    
    update_data = product_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_product, key, value)
    
    db.commit()
    db.refresh(db_product)
    return db_product

def delete_product(db: Session, product_id: int):
    db_product = get_product(db, product_id)
    if not db_product:
        raise ValueError("Product not found.")
    
    # Check if product is in any orders
    in_orders = db.query(models.OrderItem).filter(models.OrderItem.product_id == product_id).first()
    if in_orders:
        raise ValueError("Cannot delete product as it is associated with existing orders. Consider setting its stock to 0 instead.")

    db.delete(db_product)
    db.commit()
    return db_product


# --- Customer CRUD ---
def get_customer(db: Session, customer_id: int):
    return db.query(models.Customer).filter(models.Customer.id == customer_id).first()

def get_customer_by_email(db: Session, email: str):
    return db.query(models.Customer).filter(models.Customer.email == email).first()

def get_customers(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Customer).offset(skip).limit(limit).all()

def create_customer(db: Session, customer: schemas.CustomerCreate):
    # Rule: Unique customer emails
    db_customer = get_customer_by_email(db, email=customer.email)
    if db_customer:
        raise ValueError(f"Customer email '{customer.email}' is already registered.")
    
    new_customer = models.Customer(
        name=customer.name,
        email=customer.email,
        phone=customer.phone
    )
    db.add(new_customer)
    db.commit()
    db.refresh(new_customer)
    return new_customer

def update_customer(db: Session, customer_id: int, customer_update: schemas.CustomerUpdate):
    db_customer = get_customer(db, customer_id)
    if not db_customer:
        raise ValueError("Customer not found.")
    
    update_data = customer_update.model_dump(exclude_unset=True)
    
    # Check email uniqueness if email is being updated
    if "email" in update_data and update_data["email"] != db_customer.email:
        email_check = get_customer_by_email(db, email=update_data["email"])
        if email_check:
            raise ValueError(f"Customer email '{update_data['email']}' is already in use.")

    for key, value in update_data.items():
        setattr(db_customer, key, value)
    
    db.commit()
    db.refresh(db_customer)
    return db_customer

def delete_customer(db: Session, customer_id: int):
    db_customer = get_customer(db, customer_id)
    if not db_customer:
        raise ValueError("Customer not found.")
    
    # Check if customer has orders
    has_orders = db.query(models.Order).filter(models.Order.customer_id == customer_id).first()
    if has_orders:
        raise ValueError("Cannot delete customer as they have active or completed orders.")

    db.delete(db_customer)
    db.commit()
    return db_customer


# --- Order CRUD ---
def get_order(db: Session, order_id: int):
    return db.query(models.Order).filter(models.Order.id == order_id).first()

def get_orders(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Order).order_by(models.Order.created_at.desc()).offset(skip).limit(limit).all()

def create_order(db: Session, order_in: schemas.OrderCreate):
    # Rule: Check customer exists
    customer = get_customer(db, order_in.customer_id)
    if not customer:
        raise ValueError("Customer not found.")

    # Begin transactional order creation and stock adjustment
    # Use subtransactions or let SQLAlchemy session handle atomic commit
    try:
        # First, validate all items and fetch prices/stock
        items_to_create = []
        products_to_update = []

        for item in order_in.items:
            product = get_product(db, item.product_id)
            if not product:
                raise ValueError(f"Product with ID {item.product_id} does not exist.")
            
            # Rule: Ensure orders cannot be created when product stock is insufficient
            if product.stock < item.quantity:
                raise ValueError(
                    f"Insufficient stock for product '{product.name}' (SKU: {product.sku}). "
                    f"Requested: {item.quantity}, Available: {product.stock}"
                )
            
            # Record state changes (to execute together)
            products_to_update.append((product, item.quantity))
            items_to_create.append(models.OrderItem(
                product_id=product.id,
                quantity=item.quantity,
                price=product.price  # freeze current price
            ))

        # Perform stock reduction and insert order details
        new_order = models.Order(
            customer_id=order_in.customer_id,
            status="pending"
        )
        db.add(new_order)
        db.flush()  # gets new_order.id

        for order_item in items_to_create:
            order_item.order_id = new_order.id
            db.add(order_item)

        # Rule: Automatic stock reduction when orders are placed
        for product, quantity in products_to_update:
            product.stock -= quantity

        db.commit()
        db.refresh(new_order)
        return new_order

    except Exception as e:
        db.rollback()
        raise e

def update_order_status(db: Session, order_id: int, status_update: schemas.OrderUpdateStatus):
    order = get_order(db, order_id)
    if not order:
        raise ValueError("Order not found.")

    old_status = order.status
    new_status = status_update.status

    if old_status == new_status:
        return order

    try:
        # Business logic for status transitions and stock management
        if new_status == "cancelled" and old_status != "cancelled":
            # Restock items since order is cancelled
            for item in order.items:
                product = get_product(db, item.product_id)
                if product:
                    product.stock += item.quantity

        elif old_status == "cancelled" and new_status != "cancelled":
            # Re-deduct stock since order is being un-cancelled
            for item in order.items:
                product = get_product(db, item.product_id)
                if not product:
                    raise ValueError(f"Product with ID {item.product_id} no longer exists. Cannot un-cancel order.")
                if product.stock < item.quantity:
                    raise ValueError(
                        f"Insufficient stock to reactivate order. Product '{product.name}' (SKU: {product.sku}) "
                        f"requires {item.quantity}, but only has {product.stock} available."
                    )
                product.stock -= item.quantity

        order.status = new_status
        db.commit()
        db.refresh(order)
        return order
    except Exception as e:
        db.rollback()
        raise e
