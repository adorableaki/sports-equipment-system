
---

## 🗄️ STEP 1 — SET UP POSTGRESQL DATABASE

### 1. Open pgAdmin
- Launch **pgAdmin 4** from your computer
- Enter your master password when prompted

### 2. Create the Database
- Right-click **Databases** → Create → Database
- Name: `sports_db`
- Owner: `postgres`
- Click **Save**

### 3. Run the Schema File
- Expand **sports_db** in the left sidebar
- Right-click `sports_db` → **Query Tool**
- Open the file: `server/schema.sql` OR copy the content of `schema.sql` and paste it into the Query Tool
- Click the **▶️ Execute** button (or press F5)
- ✅ You should see "Query returned successfully"

### 4. Verify Tables Were Created
- In pgAdmin, refresh `sports_db` → **Schemas** → **public** → **Tables**
- You should see:
  - `equipment`
  - `borrow_records`

---

## ⚙️ STEP 2 — SET UP ENVIRONMENT FILE

### Create/Check `server/.env` File
Inside the `server` folder, create a file named `.env` with this content:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_postgres_password_here
DB_NAME=sports_db
PORT=3001
