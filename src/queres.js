
const db = require("./db"); // أو استخدام الاتصال المباشر حسب مشروعك

async function run() {
  try {
    // 1- Create tables
    await db.execute(`
      CREATE TABLE Suppliers (
        SupplierID INT AUTO_INCREMENT PRIMARY KEY,
        SupplierName TEXT,
        ContactNumber TEXT
      )
    `);

    await db.execute(`
      CREATE TABLE Products (
        ProductID INT AUTO_INCREMENT PRIMARY KEY,
        ProductName TEXT,
        Price DECIMAL(10,2),
        StockQuantity INT,
        SupplierID INT,
        FOREIGN KEY (SupplierID) REFERENCES Suppliers(SupplierID)
      )
    `);

    await db.execute(`
      CREATE TABLE Sales (
        SaleID INT AUTO_INCREMENT PRIMARY KEY,
        ProductID INT,
        QuantitySold INT,
        SaleDate DATE,
        FOREIGN KEY (ProductID) REFERENCES Products(ProductID)
      )
    `);
    console.log("1- Tables created successfully.");

    // 2- Add a column “Category” to the Products table
    await db.execute("ALTER TABLE Products ADD Category TEXT");
    console.log("2- Column Category added.");

    // 3- Remove the “Category” column from Products
    await db.execute("ALTER TABLE Products DROP COLUMN Category");
    console.log("3- Column Category removed.");

    // 4- Change “ContactNumber” column in Suppliers to VARCHAR (15)
    await db.execute("ALTER TABLE Suppliers MODIFY ContactNumber VARCHAR(15)");
    console.log("4- ContactNumber modified to VARCHAR(15).");

    // 5- Add a NOT NULL constraint to ProductName
    // ملحوظة: في بعض نسخ MySQL يفضل تحديد طول للـ TEXT عند تحويله لـ NOT NULL مثل VARCHAR(255)
    await db.execute("ALTER TABLE Products MODIFY ProductName VARCHAR(255) NOT NULL");
    console.log("5- NOT NULL constraint added to ProductName.");

    // 6- Perform Basic Inserts
    // a. Add a supplier
    await db.execute(`
      INSERT INTO Suppliers (SupplierName, ContactNumber) 
      VALUES ('FreshFoods', '01001234567')
    `);
    
    // b. Insert three products
    await db.execute(`
      INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) 
      VALUES 
      ('Milk', 15.00, 50, 1),
      ('Bread', 10.00, 30, 1),
      ('Eggs', 20.00, 40, 1)
    `);

    // c. Add a record for the sale
    await db.execute(`
      INSERT INTO Sales (ProductID, QuantitySold, SaleDate) 
      VALUES (1, 2, '2025-05-20')
    `);
    console.log("6- Basic inserts completed.");

    // 7- Update the price of 'Bread' to 25.00
    await db.execute("UPDATE Products SET Price = 25.00 WHERE ProductName = 'Bread'");
    console.log("7- Bread price updated.");

    // 8- Delete the product 'Eggs'
    await db.execute("DELETE FROM Products WHERE ProductName = 'Eggs'");
    console.log("8- Product Eggs deleted.");

    // 9- Retrieve the total quantity sold for each product
    const [task9] = await db.execute(`
      SELECT p.ProductName, SUM(s.QuantitySold) AS TotalQuantitySold 
      FROM Products p
      INNER JOIN Sales s ON p.ProductID = s.ProductID 
      GROUP BY p.ProductName
    `);
    console.log("9- Total quantity sold:", task9);

    // 10- Get the product with the highest stock
    const [task10] = await db.execute("SELECT * FROM Products ORDER BY StockQuantity DESC LIMIT 1");
    console.log("10- Product with highest stock:", task10);

    // 11- Find suppliers with names starting with 'F'
    const [task11] = await db.execute("SELECT * FROM Suppliers WHERE SupplierName LIKE 'F%'");
    console.log("11- Suppliers starting with F:", task11);

    // 12- Show all products that have never been sold
    const [task12] = await db.execute(`
      SELECT * FROM Products 
      WHERE ProductID NOT IN (SELECT DISTINCT ProductID FROM Sales)
    `);
    console.log("12- Products never sold:", task12);

    // 13- Get all sales along with product name and sale date
    const [task13] = await db.execute(`
      SELECT s.SaleID, p.ProductName, s.SaleDate 
      FROM Sales s 
      INNER JOIN Products p ON s.ProductID = p.ProductID
    `);
    console.log("13- Sales details:", task13);

    // 14- Create a user “store_manager” and give them SELECT, INSERT, and UPDATE permissions
    await db.execute("CREATE USER 'store_manager'@'localhost' IDENTIFIED BY 'password123'");
    await db.execute("GRANT SELECT, INSERT, UPDATE ON *.* TO 'store_manager'@'localhost'");
    console.log("14- User created and permissions granted.");

    // 15- Revoke UPDATE permission from “store_manager”
    await db.execute("REVOKE UPDATE ON *.* FROM 'store_manager'@'localhost'");
    console.log("15- UPDATE permission revoked.");

    // 16- Grant DELETE permission to “store_manager” only on the Sales table
    // (تأكدي من تغيير اسم retail_store لاسم قاعدة البيانات الحقيقي لديكِ إذا لزم الأمر)
    await db.execute("GRANT DELETE ON retail_store.Sales TO 'store_manager'@'localhost'");
    console.log("16- DELETE permission granted on Sales table.");

    
    await db.execute("FLUSH PRIVILEGES");

  } catch (error) {
    console.error("An error occurred:", error.message);
  } finally {
   
    process.exit();
  }
}

run();