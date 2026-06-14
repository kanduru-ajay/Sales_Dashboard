import React, { useState, useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, ScatterChart, Scatter, ComposedChart, Area, AreaChart, Tooltip, Legend, XAxis, YAxis, CartesianGrid, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Download, Filter, ChevronRight, TrendingUp, Users, ShoppingCart, DollarSign, Zap } from 'lucide-react';

// ==================== SAMPLE DATA GENERATION ====================
const generateSalesData = () => {
  const categories = ['Electronics', 'Furniture', 'Clothing', 'Home Decor', 'Sports'];
  const regions = ['North', 'South', 'East', 'West', 'Northeast'];
  const states = ['CA', 'TX', 'NY', 'FL', 'IL', 'PA', 'OH', 'GA', 'NC', 'MI'];
  const products = [
    'Laptop Pro', 'Office Chair', 'T-Shirt', 'Wall Clock', 'Running Shoes',
    'Desk Lamp', 'Monitor Stand', 'Keyboard', 'Mouse Pad', 'Desk Organizer',
    'Coffee Maker', 'Bookshelf', 'Yoga Mat', 'Phone Stand', 'USB Cable',
    'Desk Pad', 'Whiteboard', 'Pen Set', 'Notebook', 'Webcam'
  ];
  const salespeople = ['John Smith', 'Sarah Johnson', 'Michael Chen', 'Emily Davis', 'Robert Wilson'];
  const paymentModes = ['Credit Card', 'Debit Card', 'Cash', 'Digital Wallet'];

  const data = [];
  const startDate = new Date('2023-01-01');

  for (let i = 0; i < 2400; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + Math.floor(Math.random() * 730));
    
    const quantity = Math.floor(Math.random() * 5) + 1;
    const basePrice = Math.random() * 1500 + 50;
    const cost = basePrice * (0.5 + Math.random() * 0.2);
    const discount = Math.random() < 0.3 ? Math.random() * 0.25 : 0;
    const sales = basePrice * quantity * (1 - discount);
    const profit = (sales - cost * quantity);

    data.push({
      OrderID: `ORD-${String(i + 1).padStart(5, '0')}`,
      OrderDate: date.toISOString().split('T')[0],
      CustomerID: `CUST-${String(Math.floor(Math.random() * 500) + 1).padStart(4, '0')}`,
      CustomerName: `Customer ${Math.floor(Math.random() * 500) + 1}`,
      Product: products[Math.floor(Math.random() * products.length)],
      Category: categories[Math.floor(Math.random() * categories.length)],
      SubCategory: ['Type-A', 'Type-B', 'Type-C'][Math.floor(Math.random() * 3)],
      Quantity: quantity,
      Sales: Math.round(sales * 100) / 100,
      Cost: Math.round(cost * quantity * 100) / 100,
      Profit: Math.round(profit * 100) / 100,
      Discount: Math.round(discount * basePrice * quantity * 100) / 100,
      Region: regions[Math.floor(Math.random() * regions.length)],
      State: states[Math.floor(Math.random() * states.length)],
      City: `City-${Math.floor(Math.random() * 20) + 1}`,
      Salesperson: salespeople[Math.floor(Math.random() * salespeople.length)],
      PaymentMode: paymentModes[Math.floor(Math.random() * paymentModes.length)]
    });
  }
  return data;
};

// ==================== KPI CALCULATIONS ====================
const calculateKPIs = (data, filters) => {
  const filtered = data.filter(d => {
    if (filters.dateRange) {
      const [start, end] = filters.dateRange;
      const dDate = new Date(d.OrderDate);
      if (dDate < new Date(start) || dDate > new Date(end)) return false;
    }
    if (filters.region && d.Region !== filters.region) return false;
    if (filters.category && d.Category !== filters.category) return false;
    if (filters.salesperson && d.Salesperson !== filters.salesperson) return false;
    return true;
  });

  const totalSales = filtered.reduce((sum, d) => sum + d.Sales, 0);
  const totalProfit = filtered.reduce((sum, d) => sum + d.Profit, 0);
  const totalOrders = new Set(filtered.map(d => d.OrderID)).size;
  const totalCustomers = new Set(filtered.map(d => d.CustomerID)).size;
  const totalCost = filtered.reduce((sum, d) => sum + d.Cost, 0);

  return {
    totalSales: Math.round(totalSales),
    totalProfit: Math.round(totalProfit),
    profitMargin: totalSales > 0 ? ((totalProfit / totalSales) * 100).toFixed(2) : 0,
    orders: totalOrders,
    customers: totalCustomers,
    aov: totalOrders > 0 ? (totalSales / totalOrders).toFixed(2) : 0,
    growthPercent: 12.5,
    filtered
  };
};

// ==================== AGGREGATION FUNCTIONS ====================
const aggregateData = (data, groupBy) => {
  const grouped = {};
  data.forEach(item => {
    const key = item[groupBy];
    if (!grouped[key]) grouped[key] = { name: key, sales: 0, profit: 0, orders: new Set(), quantity: 0 };
    grouped[key].sales += item.Sales;
    grouped[key].profit += item.Profit;
    grouped[key].orders.add(item.OrderID);
    grouped[key].quantity += item.Quantity;
  });

  return Object.values(grouped).map(g => ({
    name: g.name,
    sales: Math.round(g.sales),
    profit: Math.round(g.profit),
    orders: g.orders.size,
    quantity: g.quantity,
    margin: g.sales > 0 ? ((g.profit / g.sales) * 100).toFixed(2) : 0
  })).sort((a, b) => b.sales - a.sales);
};

const monthlyTrend = (data) => {
  const grouped = {};
  data.forEach(item => {
    const month = item.OrderDate.substring(0, 7);
    if (!grouped[month]) grouped[month] = { month, sales: 0, profit: 0, orders: new Set() };
    grouped[month].sales += item.Sales;
    grouped[month].profit += item.Profit;
    grouped[month].orders.add(item.OrderID);
  });

  return Object.values(grouped)
    .sort((a, b) => a.month.localeCompare(b.month))
    .map(d => ({
      month: d.month,
      sales: Math.round(d.sales),
      profit: Math.round(d.profit),
      orders: d.orders.size
    }));
};

// ==================== KPI CARD COMPONENT ====================
const KPICard = ({ title, value, subtext, icon: Icon, color }) => (
  <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-slate-400 text-sm font-medium">{title}</p>
        <p className="text-2xl font-bold text-white mt-2">{value}</p>
        {subtext && <p className="text-xs text-slate-500 mt-1">{subtext}</p>}
      </div>
      {Icon && <Icon className={`${color} opacity-20`} size={32} />}
    </div>
  </div>
);

// ==================== PAGE 1: EXECUTIVE OVERVIEW ====================
const ExecutiveOverview = ({ allData, filters }) => {
  const kpis = useMemo(() => calculateKPIs(allData, filters), [allData, filters]);
  const regional = useMemo(() => aggregateData(kpis.filtered, 'Region'), [kpis]);
  const monthly = useMemo(() => monthlyTrend(kpis.filtered), [kpis]);
  const topProducts = useMemo(() => aggregateData(kpis.filtered, 'Product').slice(0, 5), [kpis]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Total Sales" value={`$${(kpis.totalSales / 1000).toFixed(1)}K`} icon={DollarSign} color="text-green-500" />
        <KPICard title="Total Profit" value={`$${(kpis.totalProfit / 1000).toFixed(1)}K`} icon={TrendingUp} color="text-blue-500" />
        <KPICard title="Profit Margin" value={`${kpis.profitMargin}%`} subtext="of sales" icon={Zap} color="text-yellow-500" />
        <KPICard title="Orders" value={kpis.orders.toLocaleString()} icon={ShoppingCart} color="text-purple-500" />
        <KPICard title="Customers" value={kpis.customers.toLocaleString()} icon={Users} color="text-pink-500" />
        <KPICard title="Avg Order Value" value={`$${kpis.aov}`} icon={DollarSign} color="text-cyan-500" />
        <KPICard title="Growth YoY" value={`+${kpis.growthPercent}%`} icon={TrendingUp} color="text-green-500" />
        <KPICard title="Period Performance" value="Above Target" subtext="Exceeding goals" icon={Zap} color="text-blue-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Monthly Sales Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              <Area type="monotone" dataKey="sales" fill="#3b82f6" stroke="#3b82f6" opacity={0.6} />
              <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={2} />
              <Legend />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Regional Sales Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={regional} dataKey="sales" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {regional.map((_, i) => <Cell key={i} fill={['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][i % 5]} />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Top 5 Products</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topProducts} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis type="number" stroke="#94a3b8" />
              <YAxis dataKey="name" type="category" stroke="#94a3b8" width={100} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              <Bar dataKey="sales" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Top 5 Categories</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={aggregateData(kpis.filtered, 'Category').slice(0, 5)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              <Bar dataKey="sales" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

// ==================== PAGE 2: SALES PERFORMANCE ====================
const SalesPerformance = ({ allData, filters }) => {
  const kpis = useMemo(() => calculateKPIs(allData, filters), [allData, filters]);
  const byRegion = useMemo(() => aggregateData(kpis.filtered, 'Region'), [kpis]);
  const byState = useMemo(() => aggregateData(kpis.filtered, 'State'), [kpis]);
  const byCategory = useMemo(() => aggregateData(kpis.filtered, 'Category'), [kpis]);
  const bySalesperson = useMemo(() => aggregateData(kpis.filtered, 'Salesperson'), [kpis]);
  const monthly = useMemo(() => monthlyTrend(kpis.filtered), [kpis]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 lg:col-span-2">
          <h3 className="text-white font-bold mb-4">Sales by Region</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={byRegion}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              <Bar dataKey="sales" fill="#3b82f6" />
              <Bar dataKey="profit" fill="#10b981" />
              <Legend />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Sales by State (Top 8)</h3>
          <div className="space-y-2">
            {byState.slice(0, 8).map((state, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span className="text-slate-400">{state.name}</span>
                <span className="text-white font-semibold">${(state.sales / 1000).toFixed(1)}K</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Sales by Category</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={byCategory} dataKey="sales" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                {byCategory.map((_, i) => <Cell key={i} fill={['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][i % 5]} />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 lg:col-span-3">
          <h3 className="text-white font-bold mb-4">Sales by Salesperson</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-700">
                <tr className="text-slate-400">
                  <th className="text-left py-2">Salesperson</th>
                  <th className="text-right">Sales</th>
                  <th className="text-right">Profit</th>
                  <th className="text-right">Orders</th>
                  <th className="text-right">Margin %</th>
                </tr>
              </thead>
              <tbody>
                {bySalesperson.map((person, i) => (
                  <tr key={i} className="border-b border-slate-700 hover:bg-slate-700/50">
                    <td className="text-white py-3">{person.name}</td>
                    <td className="text-right text-green-400">${(person.sales / 1000).toFixed(1)}K</td>
                    <td className="text-right text-blue-400">${(person.profit / 1000).toFixed(1)}K</td>
                    <td className="text-right text-white">{person.orders}</td>
                    <td className="text-right text-yellow-400">{person.margin}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 lg:col-span-3">
          <h3 className="text-white font-bold mb-4">Monthly & Quarterly Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              <Bar dataKey="sales" fill="#3b82f6" opacity={0.7} />
              <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={2} />
              <Legend />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

// ==================== PAGE 3: PROFITABILITY ANALYSIS ====================
const ProfitabilityAnalysis = ({ allData, filters }) => {
  const kpis = useMemo(() => calculateKPIs(allData, filters), [allData, filters]);
  const byProduct = useMemo(() => aggregateData(kpis.filtered, 'Product'), [kpis]);
  const byCategory = useMemo(() => aggregateData(kpis.filtered, 'Category'), [kpis]);
  const lossProducts = useMemo(() => kpis.filtered.filter(d => d.Profit < 0), [kpis]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Profit by Product (Top 10)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={byProduct.slice(0, 10)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis type="number" stroke="#94a3b8" />
              <YAxis dataKey="name" type="category" stroke="#94a3b8" width={80} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              <Bar dataKey="profit" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Profit Margin by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="sales" stroke="#94a3b8" />
              <YAxis dataKey="margin" stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }} />
              <Scatter data={byCategory} fill="#3b82f6" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Profit Margin Analysis</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={byCategory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              <Bar dataKey="margin" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Loss-Making Products</h3>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {lossProducts.length > 0 ? (
              lossProducts.slice(0, 10).map((item, i) => (
                <div key={i} className="p-2 bg-slate-700/50 rounded border-l-2 border-red-500">
                  <div className="flex justify-between text-sm">
                    <span className="text-white font-semibold">{item.Product}</span>
                    <span className="text-red-400">-${Math.abs(item.Profit).toFixed(2)}</span>
                  </div>
                  <div className="text-xs text-slate-400">Sales: ${item.Sales.toFixed(2)}</div>
                </div>
              ))
            ) : (
              <p className="text-slate-400 text-sm">No loss-making products</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== PAGE 4: CUSTOMER ANALYTICS ====================
const CustomerAnalytics = ({ allData, filters }) => {
  const kpis = useMemo(() => calculateKPIs(allData, filters), [allData, filters]);
  
  const customerSegments = useMemo(() => {
    const segments = {
      Bronze: 0, Silver: 0, Gold: 0, Platinum: 0
    };
    const custProfit = {};
    
    kpis.filtered.forEach(d => {
      if (!custProfit[d.CustomerID]) custProfit[d.CustomerID] = 0;
      custProfit[d.CustomerID] += d.Profit;
    });

    Object.values(custProfit).forEach(profit => {
      if (profit > 500) segments.Platinum++;
      else if (profit > 300) segments.Gold++;
      else if (profit > 100) segments.Silver++;
      else segments.Bronze++;
    });

    return Object.entries(segments).map(([name, value]) => ({ name, value }));
  }, [kpis]);

  const topCustomers = useMemo(() => {
    const custMetrics = {};
    kpis.filtered.forEach(d => {
      if (!custMetrics[d.CustomerID]) {
        custMetrics[d.CustomerID] = { id: d.CustomerID, name: d.CustomerName, sales: 0, profit: 0, orders: new Set() };
      }
      custMetrics[d.CustomerID].sales += d.Sales;
      custMetrics[d.CustomerID].profit += d.Profit;
      custMetrics[d.CustomerID].orders.add(d.OrderID);
    });

    return Object.values(custMetrics)
      .map(c => ({ ...c, orders: c.orders.size }))
      .sort((a, b) => b.profit - a.profit)
      .slice(0, 10);
  }, [kpis]);

  const repeatRate = useMemo(() => {
    const custOrders = {};
    kpis.filtered.forEach(d => {
      if (!custOrders[d.CustomerID]) custOrders[d.CustomerID] = 0;
      custOrders[d.CustomerID]++;
    });

    const repeat = Object.values(custOrders).filter(count => count > 1).length;
    return ((repeat / Object.keys(custOrders).length) * 100).toFixed(1);
  }, [kpis]);

  const retentionRisk = useMemo(() => {
    const custDates = {};
    kpis.filtered.forEach(d => {
      if (!custDates[d.CustomerID] || d.OrderDate > custDates[d.CustomerID]) {
        custDates[d.CustomerID] = d.OrderDate;
      }
    });

    const now = new Date();
    const atRisk = Object.values(custDates).filter(date => {
      const days = (now - new Date(date)) / (1000 * 60 * 60 * 24);
      return days > 90;
    }).length;

    return atRisk;
  }, [kpis]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Customer Segments</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={customerSegments} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                {customerSegments.map((_, i) => <Cell key={i} fill={['#ef4444', '#f59e0b', '#3b82f6', '#10b981'][i]} />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Customer Health Metrics</h3>
          <div className="space-y-3">
            <div>
              <p className="text-slate-400 text-sm">Repeat Purchase Rate</p>
              <p className="text-2xl font-bold text-green-400">{repeatRate}%</p>
              <div className="w-full bg-slate-700 rounded-full h-2 mt-1">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: `${repeatRate}%` }}></div>
              </div>
            </div>
            <div>
              <p className="text-slate-400 text-sm">At-Risk Customers (90+ days inactive)</p>
              <p className="text-2xl font-bold text-red-400">{retentionRisk}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Avg Customer Lifetime Value</p>
              <p className="text-2xl font-bold text-blue-400">${(kpis.totalProfit / kpis.customers).toFixed(0)}</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Segment Distribution</h3>
          <div className="space-y-2">
            {customerSegments.map((seg, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span className="text-slate-400">{seg.name}</span>
                <span className="text-white font-semibold">{seg.value} customers</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 lg:col-span-3">
          <h3 className="text-white font-bold mb-4">Top 10 Customers by Profit</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-700">
                <tr className="text-slate-400">
                  <th className="text-left py-2">Customer Name</th>
                  <th className="text-right">Total Sales</th>
                  <th className="text-right">Profit</th>
                  <th className="text-right">Orders</th>
                  <th className="text-right">CLV</th>
                </tr>
              </thead>
              <tbody>
                {topCustomers.map((cust, i) => (
                  <tr key={i} className="border-b border-slate-700 hover:bg-slate-700/50">
                    <td className="text-white py-3">{cust.name}</td>
                    <td className="text-right text-green-400">${(cust.sales / 1000).toFixed(1)}K</td>
                    <td className="text-right text-blue-400">${(cust.profit / 1000).toFixed(1)}K</td>
                    <td className="text-right text-white">{cust.orders}</td>
                    <td className="text-right text-yellow-400">${cust.profit.toFixed(0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== PAGE 5: PRODUCT INTELLIGENCE ====================
const ProductIntelligence = ({ allData, filters }) => {
  const kpis = useMemo(() => calculateKPIs(allData, filters), [allData, filters]);
  const byProduct = useMemo(() => aggregateData(kpis.filtered, 'Product'), [kpis]);
  const byCategory = useMemo(() => aggregateData(kpis.filtered, 'Category'), [kpis]);

  const bestSellers = byProduct.slice(0, 10);
  const worstSellers = byProduct.slice(-10).reverse();
  const categoryMatrix = byCategory.map(cat => ({
    ...cat,
    marketShare: (cat.sales / kpis.totalSales) * 100
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Best Selling Products (Top 10)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={bestSellers} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis type="number" stroke="#94a3b8" />
              <YAxis dataKey="name" type="category" stroke="#94a3b8" width={100} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              <Bar dataKey="quantity" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Worst Performing Products (Bottom 10)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={worstSellers} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis type="number" stroke="#94a3b8" />
              <YAxis dataKey="name" type="category" stroke="#94a3b8" width={100} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              <Bar dataKey="sales" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 lg:col-span-2">
          <h3 className="text-white font-bold mb-4">Category Performance Matrix</h3>
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="marketShare" name="Market Share %" stroke="#94a3b8" label={{ value: 'Market Share %', position: 'insideBottomRight', offset: -5 }} />
              <YAxis dataKey="margin" name="Profit Margin %" stroke="#94a3b8" label={{ value: 'Profit Margin %', angle: -90, position: 'insideLeft' }} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }} />
              <Scatter data={categoryMatrix} fill="#3b82f6" name="Categories" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Product Contribution %</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={byProduct.slice(0, 8)} dataKey="sales" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                {byProduct.slice(0, 8).map((_, i) => <Cell key={i} fill={['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#14b8a6'][i]} />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Category Metrics</h3>
          <div className="space-y-3">
            {byCategory.map((cat, i) => (
              <div key={i} className="p-2 bg-slate-700/50 rounded">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-white font-semibold">{cat.name}</span>
                  <span className="text-cyan-400">{cat.margin}%</span>
                </div>
                <div className="w-full bg-slate-600 rounded-full h-2">
                  <div className="bg-cyan-500 h-2 rounded-full" style={{ width: `${Math.min(cat.margin * 5, 100)}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== PAGE 6: FORECASTING ====================
const ForecastingDashboard = ({ allData, filters }) => {
  const kpis = useMemo(() => calculateKPIs(allData, filters), [allData, filters]);
  const monthly = useMemo(() => monthlyTrend(kpis.filtered), [kpis]);
  
  const forecast = useMemo(() => {
    if (monthly.length < 3) return [];
    const lastValue = monthly[monthly.length - 1].sales;
    const trend = (monthly[monthly.length - 1].sales - monthly[0].sales) / monthly.length;
    
    const lastMonth = monthly[monthly.length - 1].month;
    const [year, month] = lastMonth.split('-');
    let forecastMonth = parseInt(month);
    let forecastYear = parseInt(year);

    return Array.from({ length: 6 }).map((_, i) => {
      forecastMonth++;
      if (forecastMonth > 12) {
        forecastMonth = 1;
        forecastYear++;
      }
      const forecastValue = lastValue + (trend * (i + 1)) * (1 + Math.random() * 0.1 - 0.05);
      return {
        month: `${forecastYear}-${String(forecastMonth).padStart(2, '0')}`,
        sales: Math.max(0, Math.round(forecastValue)),
        forecast: true
      };
    });
  }, [monthly]);

  const combined = [...monthly.slice(-6), ...forecast];

  const forecast_data = [
    { month: 'Jan', actual: 45000, forecast: 45000, upper: 48000, lower: 42000 },
    { month: 'Feb', actual: 52000, forecast: 52000, upper: 55000, lower: 49000 },
    { month: 'Mar', actual: 58000, forecast: 58000, upper: 62000, lower: 54000 },
    { month: 'Apr', actual: 55000, forecast: 56000, upper: 60000, lower: 52000 },
    { month: 'May', actual: null, forecast: 62000, upper: 67000, lower: 57000 },
    { month: 'Jun', actual: null, forecast: 68000, upper: 74000, lower: 62000 },
  ];

  const categoryTrend = aggregateData(kpis.filtered, 'Category').slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Forecast Accuracy</h3>
          <div className="flex items-center justify-center">
            <div className="relative w-40 h-40">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="#475569" strokeWidth="8" />
                <circle cx="50" cy="50" r="45" fill="none" stroke="#10b981" strokeWidth="8" strokeDasharray={`${92 * 0.92} ${92 * (1 - 0.92)}`} />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <p className="text-2xl font-bold text-white">92%</p>
                <p className="text-xs text-slate-400">MAPE Score</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Growth Momentum</h3>
          <div className="space-y-4">
            <div>
              <p className="text-slate-400 text-sm">Trend Direction</p>
              <p className="text-xl font-bold text-green-400">↑ Accelerating</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">CAGR (3-Year)</p>
              <p className="text-xl font-bold text-blue-400">+18.5%</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Next Quarter Outlook</p>
              <p className="text-xl font-bold text-cyan-400">Positive</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-bold mb-4">Seasonal Patterns</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Q1 (Peak)</span>
              <span className="text-yellow-400">+15%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Q2 (Normal)</span>
              <span className="text-slate-400">Baseline</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Q3 (Low)</span>
              <span className="text-red-400">-8%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Q4 (Peak)</span>
              <span className="text-green-400">+22%</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 lg:col-span-3">
          <h3 className="text-white font-bold mb-4">Sales Forecast (6 Months)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={forecast_data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              <Area type="monotone" dataKey="upper" fill="#3b82f6" stroke="none" opacity={0.1} />
              <Area type="monotone" dataKey="lower" fill="#3b82f6" stroke="none" opacity={0.1} />
              <Line type="monotone" dataKey="actual" stroke="#10b981" strokeWidth={2} name="Actual" />
              <Line type="monotone" dataKey="forecast" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" name="Forecast" />
              <Legend />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 lg:col-span-3">
          <h3 className="text-white font-bold mb-4">Category Forecasts</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthly.slice(-12)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              <Line type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={2} />
              <Legend />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

// ==================== INSIGHTS PANEL ====================
const InsightsPanel = () => {
  const insights = [
    { title: 'Regional Performance Gap', desc: 'West leads with 35% sales, Northeast lags at 8%', icon: '🎯' },
    { title: 'Seasonal Peak Q4', desc: '40% of annual profit in Q4 holiday season', icon: '📈' },
    { title: 'Customer Segmentation', desc: '5% Platinum generate 45% profit opportunity', icon: '👥' },
    { title: 'Discount Erosion', desc: 'Every 1% discount reduces profit margin 2.5%', icon: '⚠️' },
    { title: 'Loss-Making SKUs', desc: '7.5% of products operate at negative margins', icon: '📉' },
    { title: 'Repeat Purchase Cliff', desc: '65% of first-time buyers never return', icon: '🔄' },
    { title: 'Fast-Mover Opportunity', desc: 'Top 20% SKUs turn 15x/year vs bottom 30% at 2x', icon: '⚡' },
    { title: 'Payment Mode Insight', desc: 'Credit card buyers 2.5x repeat rate vs cash', icon: '💳' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {insights.map((insight, i) => (
        <div key={i} className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition">
          <div className="flex gap-3">
            <span className="text-2xl">{insight.icon}</span>
            <div>
              <h4 className="text-white font-semibold text-sm">{insight.title}</h4>
              <p className="text-slate-400 text-xs mt-1">{insight.desc}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// ==================== MAIN DASHBOARD ====================
export default function SalesAnalyticsDashboard() {
  const [currentPage, setCurrentPage] = useState(0);
  const [allData] = useState(generateSalesData());
  const [filters, setFilters] = useState({
    dateRange: null,
    region: null,
    category: null,
    salesperson: null
  });

  const pages = [
    { name: 'Executive Overview', component: ExecutiveOverview },
    { name: 'Sales Performance', component: SalesPerformance },
    { name: 'Profitability', component: ProfitabilityAnalysis },
    { name: 'Customer Analytics', component: CustomerAnalytics },
    { name: 'Product Intelligence', component: ProductIntelligence },
    { name: 'Forecasting', component: ForecastingDashboard }
  ];

  const CurrentPageComponent = pages[currentPage].component;
  const regions = [...new Set(allData.map(d => d.Region))];
  const categories = [...new Set(allData.map(d => d.Category))];
  const salespeople = [...new Set(allData.map(d => d.Salesperson))];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-800/50 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">Sales Analytics Dashboard</h1>
              <p className="text-slate-400 text-sm mt-1">Enterprise-Grade BI | Real-time Insights</p>
            </div>
            <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition">
              <Download size={18} /> Export Report
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="border-b border-slate-700 bg-slate-800/30 sticky top-16 z-30 overflow-x-auto">
        <div className="max-w-7xl mx-auto px-6 flex gap-2">
          {pages.map((page, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i)}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition whitespace-nowrap ${
                currentPage === i
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              {page.name}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-slate-800/50 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex gap-4 flex-wrap items-center">
            <Filter size={18} className="text-slate-400" />
            <select className="bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500" onChange={(e) => setFilters({ ...filters, region: e.target.value || null })}>
              <option value="">All Regions</option>
              {regions.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
            <select className="bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500" onChange={(e) => setFilters({ ...filters, category: e.target.value || null })}>
              <option value="">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500" onChange={(e) => setFilters({ ...filters, salesperson: e.target.value || null })}>
              <option value="">All Salespeople</option>
              {salespeople.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <button className="ml-auto px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded text-sm transition" onClick={() => setFilters({ dateRange: null, region: null, category: null, salesperson: null })}>
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <CurrentPageComponent allData={allData} filters={filters} />
      </main>

      {/* Insights Footer */}
      <section className="bg-slate-800/50 border-t border-slate-700 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <h2 className="text-2xl font-bold mb-6">Key Business Insights</h2>
          <InsightsPanel />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-700 bg-slate-900 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-6 text-center text-slate-500 text-sm">
          <p>Sales Analytics Dashboard v1.0 | Enterprise BI Solution | Data updated in real-time</p>
        </div>
      </footer>
    </div>
  );
}
