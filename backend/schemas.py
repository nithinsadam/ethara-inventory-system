from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field, EmailStr, field_validator

# --- Product Schemas ---
class ProductBase(BaseModel):
    sku: str = Field(..., min_length=1, description="Unique Stock Keeping Unit (SKU)")
    name: str = Field(..., min_length=1, description="Product Name")
    description: Optional[str] = None
    price: float = Field(..., gt=0, description="Product Price (must be greater than 0)")
    stock: int = Field(..., ge=0, description="Product Stock Level (must be 0 or more)")

    @field_validator('sku')
    @classmethod
    def validate_sku(cls, v):
        v_stripped = v.strip()
        if not v_stripped:
            raise ValueError("SKU cannot be empty or just whitespace")
        return v_stripped

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1)
    description: Optional[str] = None
    price: Optional[float] = Field(None, gt=0)
    stock: Optional[int] = Field(None, ge=0)

class ProductResponse(ProductBase):
    id: int

    class Config:
        from_attributes = True


# --- Customer Schemas ---
class CustomerBase(BaseModel):
    name: str = Field(..., min_length=1, description="Customer Name")
    email: EmailStr = Field(..., description="Customer Email Address")
    phone: Optional[str] = None

class CustomerCreate(CustomerBase):
    pass

class CustomerUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1)
    email: Optional[EmailStr] = None
    phone: Optional[str] = None

class CustomerResponse(CustomerBase):
    id: int

    class Config:
        from_attributes = True


# --- Order Item Schemas ---
class OrderItemBase(BaseModel):
    product_id: int
    quantity: int = Field(..., gt=0, description="Quantity to order (must be at least 1)")

class OrderItemCreate(OrderItemBase):
    pass

class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    quantity: int
    price: float
    product: ProductResponse

    class Config:
        from_attributes = True


# --- Order Schemas ---
class OrderBase(BaseModel):
    customer_id: int

class OrderCreate(OrderBase):
    items: List[OrderItemCreate] = Field(..., min_length=1, description="List of items in the order")

class OrderUpdateStatus(BaseModel):
    status: str = Field(..., description="New status: pending, completed, cancelled")

    @field_validator('status')
    @classmethod
    def validate_status(cls, v):
        allowed = {"pending", "completed", "cancelled"}
        if v not in allowed:
            raise ValueError(f"Status must be one of {allowed}")
        return v

class OrderResponse(BaseModel):
    id: int
    customer_id: int
    status: str
    created_at: datetime
    customer: CustomerResponse
    items: List[OrderItemResponse]

    class Config:
        from_attributes = True
