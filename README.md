# Sales Analytics Dashboard using Power BI

> Enterprise-grade Sales Analytics Dashboard built using Power BI to help executives, sales managers, and business stakeholders make data-driven decisions through interactive visualizations, KPI monitoring, profitability analysis, customer intelligence, and sales forecasting.

---

# 📌 Project Overview

This project transforms raw retail/e-commerce sales data into meaningful business insights using **Power BI**, **DAX**, and **Power Query**.

The dashboard provides:

* Executive-level KPI monitoring
* Sales performance tracking
* Profitability analysis
* Customer analytics
* Product intelligence
* Future sales forecasting

The solution follows industry-standard Business Intelligence (BI) practices commonly used by large enterprises for strategic decision-making.

---

# 🎯 Business Problem

Organizations often struggle to:

* Track sales performance across regions
* Identify profitable and loss-making products
* Understand customer behavior
* Monitor business growth
* Forecast future sales trends
* Make data-driven decisions

This dashboard addresses these challenges through interactive and real-time business intelligence reports.

---

# 🚀 Key Features

## Executive Overview

Monitor:

* Total Sales
* Total Profit
* Profit Margin %
* Total Orders
* Total Customers
* Average Order Value
* Growth Percentage

---

## Sales Performance Analysis

Analyze:

* Sales by Region
* Sales by State
* Sales by Category
* Sales by Salesperson
* Monthly Trends
* Quarterly Trends
* Year-over-Year Growth

---

## Profitability Analysis

Identify:

* Most Profitable Products
* Least Profitable Products
* Profit Margins
* Discount Impact
* Revenue Drivers

---

## Customer Analytics

Track:

* Customer Segments
* Repeat Purchases
* Top Customers
* Customer Lifetime Value
* Retention Metrics

---

## Product Intelligence

Discover:

* Best-Selling Products
* Low-Performing Products
* Product Contribution %
* Category Performance

---

## Forecasting Dashboard

Predict:

* Future Sales
* Seasonal Trends
* Demand Patterns
* Growth Opportunities

---

# 🛠 Technology Stack

| Tool                 | Purpose                        |
| -------------------- | ------------------------------ |
| Power BI             | Dashboard Development          |
| Power Query          | Data Cleaning & Transformation |
| DAX                  | Business Calculations          |
| Excel / CSV          | Dataset Source                 |
| Power BI Forecasting | Predictive Analytics           |

---

# 📊 Dashboard Architecture

```mermaid
flowchart TD

A[Raw Sales Data] --> B[Power Query]

B --> C[Data Cleaning]
B --> D[Data Transformation]
B --> E[Date Table Creation]

C --> F[Data Model]
D --> F
E --> F

F --> G[DAX Measures]

G --> H[Executive Dashboard]
G --> I[Sales Dashboard]
G --> J[Profit Dashboard]
G --> K[Customer Dashboard]
G --> L[Product Dashboard]
G --> M[Forecast Dashboard]

H --> N[Business Insights]
I --> N
J --> N
K --> N
L --> N
M --> N
```

---

# 📖 Beginner-Friendly Explanation

### Step 1

Raw sales data is imported into Power BI.

Example:

| Order ID | Product | Sales   |
| -------- | ------- | ------- |
| 101      | Laptop  | ₹50,000 |

---

### Step 2

Power Query cleans the data:

* Remove duplicates
* Handle missing values
* Fix data types
* Create date columns

---

### Step 3

Build a Star Schema Data Model.

---

### Step 4

Create DAX Measures for KPIs.

Example:

```DAX
Total Sales =
SUM(Sales[Sales])
```

---

### Step 5

Develop dashboards using charts and visualizations.

---

### Step 6

Generate insights and forecasts for business users.

---

# ⭐ Data Model Architecture

## Star Schema Design

```mermaid
erDiagram

FACT_SALES {
string OrderID
date OrderDate
float Sales
float Profit
float Discount
int Quantity
}

DIM_CUSTOMER {
string CustomerID
string CustomerName
string Region
string State
}

DIM_PRODUCT {
string ProductID
string ProductName
string Category
string SubCategory
}

DIM_DATE {
date Date
int Year
int Quarter
int Month
}

DIM_SALESPERSON {
string SalespersonID
string Salesperson
}

FACT_SALES }o--|| DIM_CUSTOMER : belongs_to
FACT_SALES }o--|| DIM_PRODUCT : contains
FACT_SALES }o--|| DIM_DATE : occurs_on
FACT_SALES }o--|| DIM_SALESPERSON : handled_by
```

---

# 📊 Dashboard Navigation Flow

```mermaid
flowchart LR

A[Executive Overview]

A --> B[Sales Performance]
A --> C[Profitability Analysis]
A --> D[Customer Analytics]
A --> E[Product Intelligence]
A --> F[Forecast Dashboard]
```

---

# 📈 Key Performance Indicators (KPIs)

## Total Sales

Measures total revenue generated.

```DAX
Total Sales =
SUM(Sales[Sales])
```

---

## Total Profit

Measures net profit.

```DAX
Total Profit =
SUM(Sales[Profit])
```

---

## Profit Margin %

```DAX
Profit Margin % =
DIVIDE([Total Profit],[Total Sales])*100
```

---

## Average Order Value

```DAX
AOV =
DIVIDE([Total Sales],DISTINCTCOUNT(Sales[OrderID]))
```

---

## Customer Count

```DAX
Customer Count =
DISTINCTCOUNT(Sales[CustomerID])
```

---

## YoY Growth %

```DAX
YoY Growth % =
DIVIDE(
[Total Sales]-[Previous Year Sales],
[Previous Year Sales]
)
```

---

# 🔄 Data Processing Workflow

```mermaid
flowchart LR

A[Import Data]
--> B[Clean Data]

B --> C[Transform Data]

C --> D[Build Data Model]

D --> E[Create DAX Measures]

E --> F[Design Dashboard]

F --> G[Generate Insights]

G --> H[Forecast Sales]
```

---

# 📉 Forecasting Module

Power BI Forecasting is used to:

* Predict future sales
* Detect seasonal patterns
* Estimate growth opportunities
* Support inventory planning

Benefits:

* Better decision-making
* Revenue forecasting
* Demand planning

---

# 💡 Sample Business Insights

### Insight 1

Top 20% of products contribute over 60% of total revenue.

### Insight 2

Certain regions consistently outperform others in profitability.

### Insight 3

High discounts reduce profit margins significantly.

### Insight 4

Repeat customers generate higher average order values.

### Insight 5

Seasonal spikes occur during specific months.

---

# 🎨 UI/UX Features

✔ Modern Corporate Design

✔ Interactive Slicers

✔ Drill-Through Reports

✔ Dynamic Tooltips

✔ Responsive Layout

✔ Dark Theme

✔ Light Theme

✔ Executive KPI Cards

✔ Clean Navigation

---

# 📂 Project Structure

```text
Sales-Analytics-Dashboard/

│
├── Dataset/
│   └── Sales_Data.xlsx
│
├── Dashboard/
│   └── Sales_Analytics.pbix
│
├── Screenshots/
│   ├── Executive_Overview.png
│   ├── Sales_Performance.png
│   ├── Customer_Analytics.png
│   └── Forecasting.png
│
├── Documentation/
│   ├── DAX_Measures.md
│   ├── Data_Model.md
│   └── Business_Insights.md
│
└── README.md
```

---

# 🎓 Learning Outcomes

This project demonstrates:

* Business Intelligence
* Data Visualization
* Power BI Development
* Data Modeling
* DAX Programming
* Power Query
* KPI Design
* Forecasting
* Data Analytics
* Business Decision Support

---

# 📄 Resume Project Description

**Sales Analytics Dashboard using Power BI**

Developed an enterprise-grade Power BI dashboard for retail/e-commerce sales analysis featuring KPI tracking, profitability analysis, customer intelligence, product performance monitoring, and forecasting. Implemented data modeling, Power Query transformations, DAX calculations, and interactive visualizations to deliver actionable business insights for strategic decision-making.

---

# 🏆 Skills Demonstrated

* Power BI
* DAX
* Power Query
* Data Modeling
* Data Analytics
* Business Intelligence
* Dashboard Design
* KPI Development
* Forecasting
* Data Visualization
* Problem Solving
* Business Insights

---

## ⭐ If you found this project useful, consider giving it a star!
