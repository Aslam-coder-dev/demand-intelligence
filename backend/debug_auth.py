import pymysql

results = []
for p in ["", "password"]:
    try:
        results.append(f"Testing root with password='{p}'")
        conn = pymysql.connect(host='localhost', user='root', password=p, port=3306)
        results.append(f"SUCCESS with password='{p}'")
        conn.close()
        break
    except Exception as e:
        results.append(f"FAILED with password='{p}': {e}")

with open("e:/fortify/backend/debug_auth_results.txt", "w") as f:
    f.write("\n".join(results))
