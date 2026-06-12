from typing import List, Optional
from pydantic import BaseModel, EmailStr, constr, conint, confloat


class ProductBase(BaseModel):
    name: constr(strip_whitespace=True, min_length=1, max_length=140)
    sku: constr(strip_whitespace=True, min_length=1, max_length=80)
    price: confloat(ge=0)
    stock: conint(ge=0)
    description: Optional[str] = None


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[constr(strip_whitespace=True, min_length=1, max_length=140)] = None
    sku: Optional[constr(strip_whitespace=True, min_length=1, max_length=80)] = None
    price: Optional[confloat(ge=0)] = None
    stock: Optional[conint(ge=0)] = None
    description: Optional[str] = None


class ProductRead(ProductBase):
    id: int
    created_at: str

    class Config:
        orm_mode = True


class CustomerBase(BaseModel):
    name: constr(strip_whitespace=True, min_length=1, max_length=140)
    email: EmailStr
    phone: Optional[constr(strip_whitespace=True, max_length=40)] = None


class CustomerCreate(CustomerBase):
    pass


class CustomerRead(CustomerBase):
    id: int
    created_at: str

    class Config:
        orm_mode = True


class OrderItemCreate(BaseModel):
    product_id: int
    quantity: conint(gt=0)


class OrderItemRead(BaseModel):
    id: int
    product_id: int
    product_name: str
    quantity: int
    unit_price: float
    line_total: float

    class Config:
        orm_mode = True


class OrderCreate(BaseModel):
    customer_id: int
    items: List[OrderItemCreate]


class OrderRead(BaseModel):
    id: int
    customer_id: int
    customer_name: str
    total: float
    created_at: str
    items: List[OrderItemRead]

    class Config:
        orm_mode = True


class OrderSummary(BaseModel):
    id: int
    customer_id: int
    customer_name: str
    total: float
    created_at: str
    item_count: int

    class Config:
        orm_mode = True
