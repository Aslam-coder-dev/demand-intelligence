from sqlalchemy import create_engine, Column, Integer, String, Text, ForeignKey, Enum, DateTime, JSON, Float, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship, sessionmaker
from sqlalchemy.sql import func
import enum
import os

Base = declarative_base()

class DomainEnum(str, enum.Enum):
    software = "software"
    hardware = "hardware"

class DemandTypeEnum(str, enum.Enum):
    feature_missing = "feature_missing"
    poor_experience = "poor_experience"
    performance_issue = "performance_issue"
    integration_gap = "integration_gap"
    reliability_issue = "reliability_issue"

class UserRoleEnum(str, enum.Enum):
    user = "user"
    company = "company"

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(Enum(UserRoleEnum), nullable=False)

class Product(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    domain = Column(Enum(DomainEnum), nullable=False)

class Cluster(Base):
    __tablename__ = "clusters"
    id = Column(Integer, primary_key=True, index=True)
    domain = Column(Enum(DomainEnum), nullable=False)
    demand_type = Column(Enum(DemandTypeEnum), nullable=False)
    summary = Column(Text, nullable=True)
    demand_count = Column(Integer, default=1)

    @property
    def confidence(self):
        if self.demand_count <= 2:
            return "opinion"
        elif self.demand_count <= 5:
            return "emerging_demand"
        else:
            return "validated_demand"

class Demand(Base):
    __tablename__ = "demands"
    id = Column(Integer, primary_key=True, index=True)
    domain = Column(Enum(DomainEnum), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=True)
    demand_type = Column(Enum(DemandTypeEnum), nullable=False)
    context = Column(String(120), nullable=True)
    problem = Column(String(120), nullable=True)
    impact = Column(String(120), nullable=True)
    sentiment = Column(String(20), nullable=True)
    embedding = Column(JSON, nullable=True)
    cluster_id = Column(Integer, ForeignKey("clusters.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    cluster = relationship("Cluster")
    product = relationship("Product")

class Company(Base):
    __tablename__ = "companies"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    domain = Column(Enum(DomainEnum), nullable=False)
    keywords = Column(JSON, nullable=True)

# Database Connection
# Default to MySQL docker or local
DATABASE_URL = os.getenv("DATABASE_URL", "mysql+pymysql://root:password@localhost:3306/fortify_db")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
