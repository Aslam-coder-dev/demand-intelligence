import random
from sqlalchemy.orm import Session
from models import SessionLocal, engine, Base, Company, Product, Demand, Cluster, DomainEnum, DemandTypeEnum, User, UserRoleEnum
from similarity import generate_embedding, find_matching_cluster

# Ensure tables exist (Reset for schema changes)
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)

def seed_data():
    db = SessionLocal()
    try:
        db.query(Demand).delete()
        db.query(Cluster).delete()
        db.query(Product).delete()
        db.query(Company).delete()
        db.commit()

        companies = [
            Company(name="Lumina", domain=DomainEnum.software, keywords=["dark", "mode", "theme", "accessible"]),
            Company(name="VoltTech", domain=DomainEnum.hardware, keywords=["battery", "power", "drain", "efficiency"]),
            Company(name="DataPulse", domain=DomainEnum.software, keywords=["pdf", "export", "report", "print"]),
        ]
        for c in companies:
            db.add(c)
        db.commit()
        
        prods = [
            Product(name="Lumina Studio", domain=DomainEnum.software),
            Product(name="VoltPad Pro", domain=DomainEnum.hardware),
        ]
        for p in prods:
            db.add(p)
        db.commit()

        demand_sets = [
            {
                "id": "trending_validated",
                "domain": DomainEnum.hardware, "type": DemandTypeEnum.performance_issue,
                "summary": "Battery drains too fast during normal use.",
                "count": 7 
            },
            {
                "id": "emerging",
                "domain": DomainEnum.software, "type": DemandTypeEnum.feature_missing,
                "summary": "Add dark mode support to the interface.",
                "count": 4 
            },
            {
                "id": "opinion",
                "domain": DomainEnum.software, "type": DemandTypeEnum.integration_gap,
                "summary": "Need to export schedules to PDF directly.",
                "count": 1 
            }
        ]

        # Try to use OpenAI, if it fails, use Manual Link Mode
        use_openai = True
        try:
            generate_embedding("test")
        except Exception:
            print("Gemini API inaccessible (quota or key). Using Offline Seed Mode...")
            use_openai = False

        for d_set in demand_sets:
            print(f"Seeding set: {d_set['id']}")
            
            cluster_id = None
            if not use_openai:
                # Manual cluster creation for offline mode
                new_cluster = Cluster(
                    domain=d_set['domain'],
                    demand_type=d_set['type'],
                    summary=d_set['summary'],
                    demand_count=d_set['count']
                )
                db.add(new_cluster)
                db.commit()
                db.refresh(new_cluster)
                cluster_id = new_cluster.id

            for i in range(d_set["count"]):
                text = d_set["summary"] + (f" Variation {i}" if i > 0 else "")
                
                if use_openai:
                    embedding = generate_embedding(text)
                    matching_cluster = find_matching_cluster(db, embedding)
                    
                    if matching_cluster:
                        matching_cluster.demand_count += 1
                        cluster_id = matching_cluster.id
                    else:
                        new_cluster = Cluster(
                            domain=d_set['domain'],
                            demand_type=d_set['type'],
                            summary=d_set['summary'],
                            demand_count=1
                        )
                        db.add(new_cluster)
                        db.commit()
                        db.refresh(new_cluster)
                        cluster_id = new_cluster.id
                else:
                    embedding = [0.0] * 1536 # Dummy embedding

                sentiments = ["blocked", "frustrated", "suggestion", "suggestion", "neutral"]
                db.add(Demand(
                    domain=d_set['domain'],
                    demand_type=d_set['type'],
                    context="User feedback session",
                    problem=text,
                    impact="Limits productivity",
                    sentiment=random.choice(sentiments),
                    embedding=embedding,
                    cluster_id=cluster_id
                ))
        
        # Add a default company user for testing
        from auth import get_password_hash
        test_user = User(
            email="test@company.com",
            hashed_password=get_password_hash("password123"),
            role=UserRoleEnum.company
        )
        db.add(test_user)
        
        db.commit()
        print("Seed complete. Default User: test@company.com / password123")
    except Exception as e:
        import traceback
        print(f"Error: {e}")
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()
