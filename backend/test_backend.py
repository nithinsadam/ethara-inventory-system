import unittest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from database import Base
import models
import schemas
import crud

class TestInventorySystem(unittest.TestCase):
    def setUp(self):
        # Create an in-memory SQLite database for test isolation
        self.engine = create_engine("sqlite:///:memory:")
        TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=self.engine)
        Base.metadata.create_all(bind=self.engine)
        self.db = TestingSessionLocal()

    def tearDown(self):
        self.db.close()
        Base.metadata.drop_all(bind=self.engine)

    def test_product_sku_uniqueness(self):
        # Create first product
        p1 = schemas.ProductCreate(sku="SKU001", name="Product 1", price=10.0, stock=5)
        crud.create_product(self.db, p1)

        # Create duplicate SKU product
        p2 = schemas.ProductCreate(sku="SKU001", name="Product 2", price=15.0, stock=10)
        with self.assertRaises(ValueError) as context:
            crud.create_product(self.db, p2)
        
        self.assertIn("already registered", str(context.exception))

    def test_customer_email_uniqueness(self):
        # Create first customer
        c1 = schemas.CustomerCreate(name="John Doe", email="john@example.com", phone="12345")
        crud.create_customer(self.db, c1)

        # Create duplicate Email customer
        c2 = schemas.CustomerCreate(name="Jane Doe", email="john@example.com", phone="67890")
        with self.assertRaises(ValueError) as context:
            crud.create_customer(self.db, c2)

        self.assertIn("already registered", str(context.exception))

    def test_order_creation_success_and_stock_reduction(self):
        # Setup product & customer
        product = crud.create_product(self.db, schemas.ProductCreate(sku="SKU100", name="Widget", price=12.5, stock=10))
        customer = crud.create_customer(self.db, schemas.CustomerCreate(name="Alice", email="alice@example.com"))

        # Create order for 3 Widget items
        order_in = schemas.OrderCreate(
            customer_id=customer.id,
            items=[schemas.OrderItemCreate(product_id=product.id, quantity=3)]
        )
        order = crud.create_order(self.db, order_in)

        # Verify order state
        self.assertEqual(order.status, "pending")
        self.assertEqual(len(order.items), 1)
        self.assertEqual(order.items[0].price, 12.5)
        self.assertEqual(order.items[0].quantity, 3)

        # Verify stock reduced from 10 to 7
        db_product = crud.get_product(self.db, product.id)
        self.assertEqual(db_product.stock, 7)

    def test_order_creation_insufficient_stock(self):
        # Setup product & customer
        product = crud.create_product(self.db, schemas.ProductCreate(sku="SKU200", name="Gadget", price=20.0, stock=2))
        customer = crud.create_customer(self.db, schemas.CustomerCreate(name="Bob", email="bob@example.com"))

        # Create order for 3 Gadgets (stock is only 2)
        order_in = schemas.OrderCreate(
            customer_id=customer.id,
            items=[schemas.OrderItemCreate(product_id=product.id, quantity=3)]
        )
        with self.assertRaises(ValueError) as context:
            crud.create_order(self.db, order_in)

        self.assertIn("Insufficient stock", str(context.exception))
        # Ensure stock is unchanged
        db_product = crud.get_product(self.db, product.id)
        self.assertEqual(db_product.stock, 2)

    def test_order_cancellation_restocks_items(self):
        # Setup product & customer
        product = crud.create_product(self.db, schemas.ProductCreate(sku="SKU300", name="Item", price=5.0, stock=5))
        customer = crud.create_customer(self.db, schemas.CustomerCreate(name="Charlie", email="charlie@example.com"))

        # Create order for 4 items (stock becomes 1)
        order_in = schemas.OrderCreate(
            customer_id=customer.id,
            items=[schemas.OrderItemCreate(product_id=product.id, quantity=4)]
        )
        order = crud.create_order(self.db, order_in)
        self.assertEqual(product.stock, 1)

        # Cancel order
        crud.update_order_status(self.db, order.id, schemas.OrderUpdateStatus(status="cancelled"))

        # Verify stock restored to 5
        self.assertEqual(product.stock, 5)

if __name__ == "__main__":
    unittest.main()
