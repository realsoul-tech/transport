import React, { useState, useEffect, useRef } from 'react';

const Reports = () => {
  const [fuelEntries, setFuelEntries] = useState([]);
  const [maintenanceRecords, setMaintenanceRecords] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [isLoading, setIsLoading] = useState(true);
  const [reportType, setReportType] = useState('combined');
  const [expandedSections, setExpandedSections] = useState({
    systemOverview: true,
    vehicleReport: true,
    fuelSummary: true,
    maintenanceSummary: true,
    driverActivity: true,
    financialSummary: true
  });

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState({
    start: '',
    end: ''
  });
  const [vehicleFilter, setVehicleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [printMode, setPrintMode] = useState(false);

  const API_BASE = 'http://localhost:8080/api';
  const reportRef = useRef(null);

  useEffect(() => {
    loadReportData();
  }, [selectedMonth]);

  const loadReportData = async () => {
    setIsLoading(true);
    try {
      const [fuelResponse, maintenanceResponse, vehiclesResponse, driversResponse, usersResponse] = await Promise.all([
        fetch(`${API_BASE}/fuel`),
        fetch(`${API_BASE}/maintenance`),
        fetch(`${API_BASE}/vehicles`),
        fetch(`${API_BASE}/drivers`),
        fetch(`${API_BASE}/users`)
      ]);

      const data = await Promise.all([
        fuelResponse.ok ? fuelResponse.json() : [],
        maintenanceResponse.ok ? maintenanceResponse.json() : [],
        vehiclesResponse.ok ? vehiclesResponse.json() : [],
        driversResponse.ok ? driversResponse.json() : [],
        usersResponse.ok ? usersResponse.json() : []
      ]);

      setFuelEntries(data[0]);
      setMaintenanceRecords(data[1]);
      setVehicles(data[2]);
      setDrivers(data[3]);
      setUsers(data[4]);
    } catch (error) {
      console.error('Error loading report data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterByMonth = (data, dateField = 'date') => {
    return data.filter(item => {
      if (!item[dateField]) return false;
      const itemDate = new Date(item[dateField]);
      const itemMonth = itemDate.toISOString().slice(0, 7);
      return itemMonth === selectedMonth;
    });
  };

  const monthlyFuelEntries = filterByMonth(fuelEntries);
  const monthlyMaintenanceRecords = filterByMonth(maintenanceRecords);

  // Enhanced statistics with additional metrics
  const systemStats = {
    totalVehicles: vehicles.length,
    activeVehicles: vehicles.filter(v => v.status === 'active').length,
    totalDrivers: drivers.length,
    activeDrivers: drivers.filter(d => d.status === 'active').length,
    totalUsers: users.length,
    vehiclesInMaintenance: vehicles.filter(v => v.status === 'maintenance').length
  };

  const fuelStats = {
    totalCost: monthlyFuelEntries.reduce((sum, entry) => sum + parseFloat(entry.cost || 0), 0),
    totalLitres: monthlyFuelEntries.reduce((sum, entry) => sum + parseFloat(entry.litres || 0), 0),
    totalEntries: monthlyFuelEntries.length,
    avgCostPerLitre: monthlyFuelEntries.length > 0 ? 
      monthlyFuelEntries.reduce((sum, entry) => sum + parseFloat(entry.cost || 0), 0) / 
      monthlyFuelEntries.reduce((sum, entry) => sum + parseFloat(entry.litres || 0), 1) : 0
  };

  const maintenanceStats = {
    totalCost: monthlyMaintenanceRecords.reduce((sum, record) => sum + parseFloat(record.cost || 0), 0),
    totalRecords: monthlyMaintenanceRecords.length,
    completed: monthlyMaintenanceRecords.filter(r => r.status === 'Completed').length,
    scheduled: monthlyMaintenanceRecords.filter(r => r.status === 'Scheduled').length,
    inProgress: monthlyMaintenanceRecords.filter(r => r.status === 'In Progress').length,
    overdue: monthlyMaintenanceRecords.filter(r => r.status === 'Overdue').length
  };

  // Grouping functions
  const fuelByVehicle = monthlyFuelEntries.reduce((acc, entry) => {
    if (!acc[entry.vehicle]) {
      acc[entry.vehicle] = {
        totalCost: 0,
        totalLitres: 0,
        entries: 0
      };
    }
    acc[entry.vehicle].totalCost += parseFloat(entry.cost || 0);
    acc[entry.vehicle].totalLitres += parseFloat(entry.litres || 0);
    acc[entry.vehicle].entries += 1;
    return acc;
  }, {});

  const maintenanceByVehicle = monthlyMaintenanceRecords.reduce((acc, record) => {
    if (!acc[record.vehicles]) {
      acc[record.vehicles] = {
        totalCost: 0,
        records: 0,
        types: {}
      };
    }
    acc[record.vehicles].totalCost += parseFloat(record.cost || 0);
    acc[record.vehicles].records += 1;
    
    if (!acc[record.vehicles].types[record.maintenanceType]) {
      acc[record.vehicles].types[record.maintenanceType] = 0;
    }
    acc[record.vehicles].types[record.maintenanceType] += parseFloat(record.cost || 0);
    
    return acc;
  }, {});

  // Driver activity summary
  const driverActivity = monthlyFuelEntries.reduce((acc, entry) => {
    if (!acc[entry.driver]) {
      acc[entry.driver] = {
        trips: 0,
        totalFuel: 0,
        vehicles: new Set()
      };
    }
    acc[entry.driver].trips += 1;
    acc[entry.driver].totalFuel += parseFloat(entry.litres || 0);
    acc[entry.driver].vehicles.add(entry.vehicle);
    return acc;
  }, {});

  // Financial Summary
  const financialSummary = {
    totalExpenses: fuelStats.totalCost + maintenanceStats.totalCost,
    fuelPercentage: ((fuelStats.totalCost / (fuelStats.totalCost + maintenanceStats.totalCost)) * 100) || 0,
    maintenancePercentage: ((maintenanceStats.totalCost / (fuelStats.totalCost + maintenanceStats.totalCost)) * 100) || 0
  };

  // Utility functions
  const formatCurrency = (amount) => {
    return `₵${parseFloat(amount || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getMonthName = (monthString) => {
    const date = new Date(monthString + '-01');
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  // PRINT FUNCTIONALITY
  const handlePrint = () => {
    setPrintMode(true);
    
    // Wait for state update and then trigger print
    setTimeout(() => {
      window.print();
      // Reset print mode after printing
      setTimeout(() => setPrintMode(false), 1000);
    }, 100);
  };

  // EXPORT TO PDF/CSV FUNCTION
  const handleExportPDF = () => {
    // Create a print-friendly version
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Transport Report - ${getMonthName(selectedMonth)}</title>
          <style>
            @media print {
              @page {
                size: A4 landscape;
                margin: 20mm;
              }
              body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 0;
                color: #000;
              }
              .report-header {
                text-align: center;
                margin-bottom: 30px;
                border-bottom: 2px solid #000;
                padding-bottom: 20px;
              }
              .report-header h1 {
                color: #000;
                margin: 0;
                font-size: 24px;
              }
              .report-header p {
                color: #666;
                margin: 5px 0;
              }
              .stats-grid {
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                gap: 15px;
                margin-bottom: 30px;
              }
              .stat-card {
                border: 1px solid #ddd;
                border-radius: 8px;
                padding: 15px;
                text-align: center;
                background: #f9f9f9;
              }
              .stat-card .value {
                font-size: 20px;
                font-weight: bold;
                margin: 10px 0;
              }
              .stat-card .subtitle {
                font-size: 12px;
                color: #666;
              }
              .section {
                margin-bottom: 30px;
                page-break-inside: avoid;
              }
              .section-title {
                background: #f0f0f0;
                padding: 10px;
                border-left: 4px solid #3b82f6;
                margin-bottom: 15px;
                font-weight: bold;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 15px;
              }
              th {
                background: #f8f9fa;
                border: 1px solid #dee2e6;
                padding: 10px;
                text-align: left;
                font-weight: bold;
              }
              td {
                border: 1px solid #dee2e6;
                padding: 8px 10px;
              }
              .progress-bar {
                height: 8px;
                background: #e5e7eb;
                border-radius: 4px;
                overflow: hidden;
                margin: 5px 0;
              }
              .progress-fill {
                height: 100%;
                background: #3b82f6;
              }
              .footer {
                text-align: center;
                margin-top: 40px;
                padding-top: 20px;
                border-top: 1px solid #ddd;
                font-size: 12px;
                color: #666;
              }
              .no-print {
                display: none !important;
              }
            }
          </style>
        </head>
        <body>
          <div class="report-header">
            <h1>Transport Analytics Report</h1>
            <p>Report Period: ${getMonthName(selectedMonth)}</p>
            <p>Generated on: ${new Date().toLocaleString()}</p>
          </div>
          
          <div class="stats-grid">
            <div class="stat-card">
              <div>Total Vehicles</div>
              <div class="value">${systemStats.totalVehicles}</div>
              <div class="subtitle">${systemStats.activeVehicles} active</div>
            </div>
            <div class="stat-card">
              <div>Active Drivers</div>
              <div class="value">${systemStats.activeDrivers}</div>
              <div class="subtitle">${systemStats.totalDrivers} total</div>
            </div>
            <div class="stat-card">
              <div>Fuel Consumption</div>
              <div class="value">${formatCurrency(fuelStats.totalCost)}</div>
              <div class="subtitle">${fuelStats.totalLitres.toFixed(0)} litres</div>
            </div>
            <div class="stat-card">
              <div>Maintenance</div>
              <div class="value">${formatCurrency(maintenanceStats.totalCost)}</div>
              <div class="subtitle">${maintenanceStats.totalRecords} records</div>
            </div>
          </div>
          
          <div class="section">
            <div class="section-title">System Overview</div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
              <div>
                <div style="margin-bottom: 15px;">
                  <strong>Vehicle Utilization:</strong>
                  <div>${((systemStats.activeVehicles / systemStats.totalVehicles) * 100).toFixed(0)}%</div>
                  <div class="progress-bar">
                    <div class="progress-fill" style="width: ${(systemStats.activeVehicles / systemStats.totalVehicles) * 100}%"></div>
                  </div>
                </div>
                <div>
                  <strong>Driver Engagement:</strong>
                  <div>${((systemStats.activeDrivers / systemStats.totalDrivers) * 100).toFixed(0)}%</div>
                  <div class="progress-bar">
                    <div class="progress-fill" style="width: ${(systemStats.activeDrivers / systemStats.totalDrivers) * 100}%"></div>
                  </div>
                </div>
              </div>
              <div>
                <div style="margin-bottom: 15px;">
                  <strong>Active Vehicles:</strong> ${((systemStats.activeVehicles / systemStats.totalVehicles) * 100).toFixed(1)}%
                  <div class="progress-bar">
                    <div class="progress-fill" style="width: ${(systemStats.activeVehicles / systemStats.totalVehicles) * 100}%"></div>
                  </div>
                </div>
                <div>
                  <strong>In Maintenance:</strong> ${((systemStats.vehiclesInMaintenance / systemStats.totalVehicles) * 100).toFixed(1)}%
                  <div class="progress-bar">
                    <div class="progress-fill" style="width: ${(systemStats.vehiclesInMaintenance / systemStats.totalVehicles) * 100}%"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="section">
            <div class="section-title">Vehicle Fleet (${vehicles.length} vehicles)</div>
            <table>
              <thead>
                <tr>
                  <th>Vehicle Details</th>
                  <th>Registration</th>
                  <th>Driver</th>
                  <th>Status</th>
                  <th>Last Service</th>
                </tr>
              </thead>
              <tbody>
                ${vehicles.map(vehicle => `
                  <tr>
                    <td>${vehicle.name || `Vehicle ${vehicle.id}`}<br><small>${vehicle.type || ''}</small></td>
                    <td>${vehicle.licensePlate || 'N/A'}</td>
                    <td>${vehicle.assignedDriver || '—'}</td>
                    <td>${vehicle.status || 'Unknown'}</td>
                    <td>${vehicle.lastMaintenanceDate ? formatDate(vehicle.lastMaintenanceDate) : 'No record'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          
          <div class="section">
            <div class="section-title">Fuel Consumption Analysis (${fuelStats.totalEntries} entries)</div>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 20px;">
              <div class="stat-card">
                <div>Total Cost</div>
                <div class="value">${formatCurrency(fuelStats.totalCost)}</div>
              </div>
              <div class="stat-card">
                <div>Total Volume</div>
                <div class="value">${fuelStats.totalLitres.toFixed(1)} L</div>
              </div>
              <div class="stat-card">
                <div>Total Entries</div>
                <div class="value">${fuelStats.totalEntries}</div>
              </div>
              <div class="stat-card">
                <div>Avg Cost/L</div>
                <div class="value">${formatCurrency(fuelStats.avgCostPerLitre)}</div>
              </div>
            </div>
          </div>
          
          <div class="section">
            <div class="section-title">Maintenance Overview (${maintenanceStats.totalRecords} records)</div>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 20px;">
              <div class="stat-card">
                <div>Completed</div>
                <div class="value">${maintenanceStats.completed}</div>
              </div>
              <div class="stat-card">
                <div>Scheduled</div>
                <div class="value">${maintenanceStats.scheduled}</div>
              </div>
              <div class="stat-card">
                <div>In Progress</div>
                <div class="value">${maintenanceStats.inProgress}</div>
              </div>
              <div class="stat-card">
                <div>Overdue</div>
                <div class="value">${maintenanceStats.overdue}</div>
              </div>
            </div>
          </div>
          
          <div class="section">
            <div class="section-title">Driver Performance (${Object.keys(driverActivity).length} drivers)</div>
            <table>
              <thead>
                <tr>
                  <th>Driver</th>
                  <th>Trips</th>
                  <th>Fuel Used</th>
                  <th>Efficiency</th>
                </tr>
              </thead>
              <tbody>
                ${Object.entries(driverActivity).map(([driver, data]) => `
                  <tr>
                    <td>${driver}</td>
                    <td>${data.trips}</td>
                    <td>${data.totalFuel.toFixed(1)} L</td>
                    <td>${(data.totalFuel / data.trips || 0).toFixed(1)} L/trip</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          
          <div class="section">
            <div class="section-title">Financial Summary</div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px;">
              <div>
                <strong>Expense Breakdown</strong>
                <div style="margin-top: 15px;">
                  <div style="margin-bottom: 10px;">
                    <div style="display: flex; justify-content: space-between;">
                      <span>Fuel Costs:</span>
                      <span>${formatCurrency(fuelStats.totalCost)}</span>
                    </div>
                    <div class="progress-bar">
                      <div class="progress-fill" style="width: ${financialSummary.fuelPercentage}%"></div>
                    </div>
                    <div style="text-align: right; font-size: 12px;">${financialSummary.fuelPercentage.toFixed(1)}% of total</div>
                  </div>
                  <div>
                    <div style="display: flex; justify-content: space-between;">
                      <span>Maintenance Costs:</span>
                      <span>${formatCurrency(maintenanceStats.totalCost)}</span>
                    </div>
                    <div class="progress-bar">
                      <div class="progress-fill" style="width: ${financialSummary.maintenancePercentage}%"></div>
                    </div>
                    <div style="text-align: right; font-size: 12px;">${financialSummary.maintenancePercentage.toFixed(1)}% of total</div>
                  </div>
                </div>
              </div>
              <div style="text-align: center; background: #f0f9ff; padding: 20px; border-radius: 8px;">
                <div style="font-size: 12px; color: #666; margin-bottom: 10px;">Total Monthly Expenses</div>
                <div style="font-size: 28px; font-weight: bold; color: #1e40af; margin: 10px 0;">${formatCurrency(financialSummary.totalExpenses)}</div>
                <div style="font-size: 14px; color: #666;">Combined operational costs for ${getMonthName(selectedMonth)}</div>
              </div>
            </div>
          </div>
          
          <div class="footer">
            <p>EAC Transport Management System | Report generated on ${new Date().toLocaleString()}</p>
            <p>Confidential - For internal use only</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  // EXPORT TO CSV FUNCTION
  const handleExportCSV = () => {
    // Prepare data for CSV
    const csvData = [
      ['Transport Analytics Report', '', '', '', ''],
      ['Report Period:', getMonthName(selectedMonth), '', '', ''],
      ['Generated on:', new Date().toLocaleString(), '', '', ''],
      ['', '', '', '', ''],
      ['Summary Statistics', '', '', '', ''],
      ['Total Vehicles', systemStats.totalVehicles.toString(), '', '', ''],
      ['Active Vehicles', systemStats.activeVehicles.toString(), '', '', ''],
      ['Total Drivers', systemStats.totalDrivers.toString(), '', '', ''],
      ['Active Drivers', systemStats.activeDrivers.toString(), '', '', ''],
      ['Total Users', systemStats.totalUsers.toString(), '', '', ''],
      ['Vehicles in Maintenance', systemStats.vehiclesInMaintenance.toString(), '', '', ''],
      ['', '', '', '', ''],
      ['Fuel Statistics', '', '', '', ''],
      ['Total Fuel Cost', formatCurrency(fuelStats.totalCost), '', '', ''],
      ['Total Fuel Volume', `${fuelStats.totalLitres.toFixed(1)} L`, '', '', ''],
      ['Total Fuel Entries', fuelStats.totalEntries.toString(), '', '', ''],
      ['Average Cost per Litre', formatCurrency(fuelStats.avgCostPerLitre), '', '', ''],
      ['', '', '', '', ''],
      ['Maintenance Statistics', '', '', '', ''],
      ['Total Maintenance Cost', formatCurrency(maintenanceStats.totalCost), '', '', ''],
      ['Total Maintenance Records', maintenanceStats.totalRecords.toString(), '', '', ''],
      ['Completed', maintenanceStats.completed.toString(), '', '', ''],
      ['Scheduled', maintenanceStats.scheduled.toString(), '', '', ''],
      ['In Progress', maintenanceStats.inProgress.toString(), '', '', ''],
      ['Overdue', maintenanceStats.overdue.toString(), '', '', ''],
      ['', '', '', '', ''],
      ['Financial Summary', '', '', '', ''],
      ['Total Expenses', formatCurrency(financialSummary.totalExpenses), '', '', ''],
      ['Fuel Percentage', `${financialSummary.fuelPercentage.toFixed(1)}%`, '', '', ''],
      ['Maintenance Percentage', `${financialSummary.maintenancePercentage.toFixed(1)}%`, '', '', ''],
      ['', '', '', '', ''],
      ['Vehicle List', '', '', '', ''],
      ['Vehicle Name', 'Registration', 'Type', 'Driver', 'Status', 'Last Service'],
      ...vehicles.map(v => [
        v.name || `Vehicle ${v.id}`,
        v.licensePlate || 'N/A',
        v.type || '',
        v.assignedDriver || '—',
        v.status || 'Unknown',
        v.lastMaintenanceDate ? formatDate(v.lastMaintenanceDate) : 'No record'
      ])
    ];

    // Convert to CSV string
    const csvContent = csvData.map(row => 
      row.map(cell => `"${cell}"`).join(',')
    ).join('\n');

    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `transport-report-${selectedMonth}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const StatCard = ({ title, value, subtitle, icon, color }) => (
    <div className={`bg-gradient-to-br ${color} p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 ${printMode ? 'print-stat-card' : ''}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
          <span className="text-2xl">{icon}</span>
        </div>
        <div className="text-right">
          <div className="text-sm font-medium opacity-90">{title}</div>
          <div className="text-2xl font-bold mt-1">{value}</div>
          {subtitle && <div className="text-xs opacity-75 mt-1">{subtitle}</div>}
        </div>
      </div>
    </div>
  );

  const ProgressBar = ({ percentage, color, label }) => (
    <div className="mb-4">
      <div className="flex justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className="text-sm font-medium text-gray-700">{percentage.toFixed(1)}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
        <div 
          className={`h-3 rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );

  const ReportCard = ({ title, icon, children, sectionKey, badge }) => {
    const isExpanded = expandedSections[sectionKey];
    
    return (
      <div className={`bg-white rounded-2xl shadow-lg border border-gray-100 mb-6 overflow-hidden hover:shadow-xl transition-all duration-300 ${printMode ? 'print-section' : ''}`}>
        <button
          onClick={() => toggleSection(sectionKey)}
          className={`w-full px-6 py-5 text-left hover:bg-gray-50 transition-all duration-300 flex items-center justify-between group ${printMode ? 'print-section-header' : ''}`}
        >
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <span className="text-xl text-white">{icon}</span>
              </div>
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-xs text-white font-bold">{badge}</span>
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">{title}</h3>
              <p className="text-sm text-gray-500 flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isExpanded ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                {isExpanded ? 'Expanded' : 'Collapsed'}
              </p>
            </div>
          </div>
          <svg
            className={`w-6 h-6 text-gray-400 transform transition-all duration-300 ${
              isExpanded ? 'rotate-180 text-blue-500' : ''
            } ${printMode ? 'hidden' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        
        <div className={`transition-all duration-500 ease-out ${
          isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'
        }`}>
          <div className="px-6 pb-6 pt-2">
            {children}
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-100 border-t-blue-600"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-2xl">📊</div>
            </div>
          </div>
          <p className="mt-6 text-gray-600 font-medium animate-pulse">Preparing your analytics dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 md:p-8 ${printMode ? 'print-mode' : ''}`} ref={reportRef}>
      <div className="max-w-7xl mx-auto">
        {/* Action Buttons */}
        <div className="flex justify-end gap-3 mb-6 print:hidden">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export CSV
          </button>
          <button
            onClick={handleExportPDF}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            Export PDF
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print Report
          </button>
        </div>

        {/* Enhanced Header */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-8 mb-8 shadow-xl">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Transport Analytics Dashboard</h1>
                <p className="text-blue-100 text-lg">Comprehensive insights for {getMonthName(selectedMonth)}</p>
              </div>
              <div className="mt-6 lg:mt-0">
                <div className="inline-flex items-center bg-white/20 backdrop-blur-sm rounded-full px-6 py-3 print:hidden">
                  <span className="text-white mr-3">📅</span>
                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="bg-transparent text-white placeholder-blue-200 focus:outline-none"
                  />
                </div>
                <div className="hidden print:block text-white">
                  <div className="text-sm">Report Period: {getMonthName(selectedMonth)}</div>
                  <div className="text-sm">Generated: {new Date().toLocaleString()}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard 
              title="Total Vehicles" 
              value={systemStats.totalVehicles}
              subtitle={`${systemStats.activeVehicles} active`}
              icon="🚗"
              color="from-blue-500 to-blue-600"
            />
            <StatCard 
              title="Active Drivers" 
              value={systemStats.activeDrivers}
              subtitle={`${systemStats.totalDrivers} total`}
              icon="👨‍✈️"
              color="from-emerald-500 to-emerald-600"
            />
            <StatCard 
              title="Fuel Consumption" 
              value={formatCurrency(fuelStats.totalCost)}
              subtitle={`${fuelStats.totalLitres.toFixed(0)} litres`}
              icon="⛽"
              color="from-amber-500 to-amber-600"
            />
            <StatCard 
              title="Maintenance" 
              value={formatCurrency(maintenanceStats.totalCost)}
              subtitle={`${maintenanceStats.totalRecords} records`}
              icon="🔧"
              color="from-purple-500 to-purple-600"
            />
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-8">
          {/* System Overview */}
          <ReportCard 
            title="System Overview" 
            icon="🏢"
            sectionKey="systemOverview"
            badge=""
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-4">Performance Metrics</h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl">
                    <span className="font-medium text-gray-700">Vehicle Utilization</span>
                    <span className="text-2xl font-bold text-blue-600">
                      {((systemStats.activeVehicles / systemStats.totalVehicles) * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-emerald-50 to-emerald-100 rounded-xl">
                    <span className="font-medium text-gray-700">Driver Engagement</span>
                    <span className="text-2xl font-bold text-emerald-600">
                      {((systemStats.activeDrivers / systemStats.totalDrivers) * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-4">Status Distribution</h4>
                <div className="space-y-3">
                  <ProgressBar 
                    percentage={(systemStats.activeVehicles / systemStats.totalVehicles) * 100}
                    color="bg-gradient-to-r from-green-400 to-green-500"
                    label="Active Vehicles"
                  />
                  <ProgressBar 
                    percentage={(systemStats.vehiclesInMaintenance / systemStats.totalVehicles) * 100}
                    color="bg-gradient-to-r from-yellow-400 to-yellow-500"
                    label="In Maintenance"
                  />
                </div>
              </div>
            </div>
          </ReportCard>

          {/* Vehicle Fleet Report */}
          <ReportCard 
            title="Vehicle Fleet Report" 
            icon="🚗"
            sectionKey="vehicleReport"
            badge={vehicles.length}
          >
            <div className="overflow-hidden rounded-2xl border border-gray-200">
              <div className="grid grid-cols-5 gap-4 p-6 bg-gradient-to-r from-gray-50 to-gray-100 border-b">
                <div className="font-semibold text-gray-700">Vehicle Details</div>
                <div className="font-semibold text-gray-700">Registration</div>
                <div className="font-semibold text-gray-700">Driver</div>
                <div className="font-semibold text-gray-700">Status</div>
                <div className="font-semibold text-gray-700">Last Service</div>
              </div>
              <div className="divide-y divide-gray-100">
                {vehicles.map((vehicle) => (
                  <div key={vehicle.id} className="grid grid-cols-5 gap-4 p-6 hover:bg-gray-50 transition-colors">
                    <div>
                      <div className="font-medium text-gray-900">{vehicle.name || `Vehicle ${vehicle.id}`}</div>
                      <div className="text-sm text-gray-500">{vehicle.type}</div>
                    </div>
                    <div>
                      <span className="font-mono font-bold text-gray-800 px-3 py-1 bg-gray-100 rounded-lg">
                        {vehicle.licensePlate}
                      </span>
                    </div>
                    <div className="text-gray-700">{vehicle.assignedDriver || '—'}</div>
                    <div>
                      <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium ${
                        vehicle.status === 'active' ? 'bg-green-100 text-green-800' :
                        vehicle.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        <span className={`w-2 h-2 rounded-full mr-2 ${
                          vehicle.status === 'active' ? 'bg-green-500' :
                          vehicle.status === 'maintenance' ? 'bg-yellow-500' : 'bg-gray-500'
                        }`}></span>
                        {vehicle.status}
                      </span>
                    </div>
                    <div className="text-gray-600">
                      {vehicle.lastMaintenanceDate ? formatDate(vehicle.lastMaintenanceDate) : 'No record'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ReportCard>

          {/* Fuel Consumption */}
          {(reportType === 'combined' || reportType === 'fuel') && (
            <ReportCard 
              title="Fuel Consumption Analysis" 
              icon="⛽"
              sectionKey="fuelSummary"
              badge={fuelStats.totalEntries}
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <h4 className="text-lg font-semibold text-gray-800 mb-6">Monthly Fuel Statistics</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-5 rounded-2xl border border-blue-200">
                      <div className="text-sm text-blue-600 font-semibold mb-2">Total Cost</div>
                      <div className="text-2xl font-bold text-blue-800">{formatCurrency(fuelStats.totalCost)}</div>
                    </div>
                    <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-5 rounded-2xl border border-emerald-200">
                      <div className="text-sm text-emerald-600 font-semibold mb-2">Total Volume</div>
                      <div className="text-2xl font-bold text-emerald-800">{fuelStats.totalLitres.toFixed(1)} L</div>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-5 rounded-2xl border border-purple-200">
                      <div className="text-sm text-purple-600 font-semibold mb-2">Total Entries</div>
                      <div className="text-2xl font-bold text-purple-800">{fuelStats.totalEntries}</div>
                    </div>
                    <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-5 rounded-2xl border border-amber-200">
                      <div className="text-sm text-amber-600 font-semibold mb-2">Avg Cost/L</div>
                      <div className="text-2xl font-bold text-amber-800">{formatCurrency(fuelStats.avgCostPerLitre)}</div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="text-lg font-semibold text-gray-800 mb-4">Top Vehicles by Fuel</h4>
                  <div className="space-y-4">
                    {Object.entries(fuelByVehicle)
                      .slice(0, 4)
                      .sort(([,a], [,b]) => b.totalCost - a.totalCost)
                      .map(([vehicle, data], index) => (
                        <div key={vehicle} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                              <span className="text-blue-600 text-sm font-bold">{index + 1}</span>
                            </div>
                            <div>
                              <div className="font-medium text-gray-800">{vehicle}</div>
                              <div className="text-sm text-gray-500">{data.entries} entries</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-gray-800">{formatCurrency(data.totalCost)}</div>
                            <div className="text-sm text-gray-500">{data.totalLitres.toFixed(1)} L</div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </ReportCard>
          )}

          {/* Maintenance Overview */}
          <ReportCard 
            title="Maintenance Overview" 
            icon="🔧"
            sectionKey="maintenanceSummary"
            badge={maintenanceStats.totalRecords}
          >
            <div className="space-y-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl">
                  <div className="text-3xl font-bold text-green-600">{maintenanceStats.completed}</div>
                  <div className="text-sm text-green-700 font-medium mt-2">Completed</div>
                </div>
                <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl">
                  <div className="text-3xl font-bold text-blue-600">{maintenanceStats.scheduled}</div>
                  <div className="text-sm text-blue-700 font-medium mt-2">Scheduled</div>
                </div>
                <div className="text-center p-6 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-2xl">
                  <div className="text-3xl font-bold text-yellow-600">{maintenanceStats.inProgress}</div>
                  <div className="text-sm text-yellow-700 font-medium mt-2">In Progress</div>
                </div>
                <div className="text-center p-6 bg-gradient-to-br from-red-50 to-red-100 rounded-2xl">
                  <div className="text-3xl font-bold text-red-600">{maintenanceStats.overdue}</div>
                  <div className="text-sm text-red-700 font-medium mt-2">Overdue</div>
                </div>
              </div>
              
              <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-4">Recent Maintenance Activities</h4>
                <div className="overflow-hidden rounded-2xl border border-gray-200">
                  {monthlyMaintenanceRecords.slice(0, 5).map((record, index) => (
                    <div key={index} className={`p-4 flex items-center justify-between ${
                      index % 2 === 0 ? 'bg-gray-50' : 'bg-white'
                    } hover:bg-blue-50 transition-colors`}>
                      <div className="flex items-center">
                        <div className={`w-3 h-3 rounded-full mr-4 ${
                          record.status === 'Completed' ? 'bg-green-500' :
                          record.status === 'Scheduled' ? 'bg-blue-500' :
                          record.status === 'In Progress' ? 'bg-yellow-500' : 'bg-red-500'
                        }`}></div>
                        <div>
                          <div className="font-medium text-gray-800">{record.vehicles || 'Unknown Vehicle'}</div>
                          <div className="text-sm text-gray-500">{record.maintenanceType}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-gray-800">{formatCurrency(record.cost)}</div>
                        <div className="text-sm text-gray-500">{formatDate(record.date)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ReportCard>

          {/* Driver Activity */}
          <ReportCard 
            title="Driver Performance" 
            icon="👨‍✈️"
            sectionKey="driverActivity"
            badge={Object.keys(driverActivity).length}
          >
            <div className="overflow-hidden rounded-2xl border border-gray-200">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Driver</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Trips</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Fuel Used</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Efficiency</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {Object.entries(driverActivity).map(([driver, data], index) => (
                    <tr key={driver} className="hover:bg-blue-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold">{driver.charAt(0)}</span>
                          </div>
                          <div className="ml-4">
                            <div className="font-medium text-gray-900">{driver}</div>
                            <div className="text-sm text-gray-500">{Array.from(data.vehicles).join(', ')}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-lg font-bold text-gray-800">{data.trips}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-lg font-bold text-gray-800">{data.totalFuel.toFixed(1)} L</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-lg font-bold text-emerald-600">
                          {(data.totalFuel / data.trips || 0).toFixed(1)} L/trip
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <span key={i} className={`text-xl ${
                              i < Math.min(5, Math.floor(data.trips / 2))
                                ? 'text-yellow-400'
                                : 'text-gray-300'
                            }`}>★</span>
                          ))}
                          <span className="ml-2 text-sm text-gray-600">
                            {data.trips > 10 ? 'Excellent' : data.trips > 5 ? 'Good' : 'Average'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ReportCard>

          {/* Financial Summary */}
          <ReportCard 
            title="Financial Summary" 
            icon="💰"
            sectionKey="financialSummary"
            badge="Analysis"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-8 rounded-2xl">
                <h4 className="text-lg font-semibold text-gray-800 mb-6">Expense Breakdown</h4>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="font-medium text-gray-700">Fuel Costs</span>
                      <span className="font-bold text-gray-800">{formatCurrency(fuelStats.totalCost)}</span>
                    </div>
                    <ProgressBar 
                      percentage={financialSummary.fuelPercentage} 
                      color="bg-gradient-to-r from-blue-500 to-blue-600"
                      label={`${financialSummary.fuelPercentage.toFixed(1)}% of total`}
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="font-medium text-gray-700">Maintenance Costs</span>
                      <span className="font-bold text-gray-800">{formatCurrency(maintenanceStats.totalCost)}</span>
                    </div>
                    <ProgressBar 
                      percentage={financialSummary.maintenancePercentage} 
                      color="bg-gradient-to-r from-purple-500 to-purple-600"
                      label={`${financialSummary.maintenancePercentage.toFixed(1)}% of total`}
                    />
                  </div>
                </div>
              </div>
              
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-2xl flex flex-col justify-center">
                <div className="text-center">
                  <div className="text-5xl font-bold text-blue-800 mb-4">
                    {formatCurrency(financialSummary.totalExpenses)}
                  </div>
                  <p className="text-lg text-blue-700 font-medium">Total Monthly Expenses</p>
                  <p className="text-sm text-blue-600 mt-2">Combined operational costs for {getMonthName(selectedMonth)}</p>
                </div>
              </div>
            </div>
          </ReportCard>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center space-x-4 text-gray-500">
            <span className="text-sm">Generated on {new Date().toLocaleString()}</span>
            <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
            <span className="text-sm">EAC Transport Management System</span>
            <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
            <span className="text-sm font-medium text-blue-600">v2.1.4</span>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          /* Hide non-essential elements */
          .print\\:hidden,
          button,
          input,
          select,
          .hover\\:shadow-xl,
          .hover\\:-translate-y-1,
          .group-hover\\:scale-110,
          .hover\\:bg-gray-50,
          .hover\\:bg-blue-50,
          .hover\\:shadow-lg,
          [class*="hover:"] {
            display: none !important;
          }
          
          /* Print-specific styles */
          body {
            background: white !important;
            color: black !important;
            font-size: 12pt !important;
            line-height: 1.5 !important;
          }
          
          .min-h-screen {
            min-height: auto !important;
            padding: 0 !important;
          }
          
          .max-w-7xl {
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          
          /* Remove gradients and shadows for print */
          .bg-gradient-to-br,
          .bg-gradient-to-r {
            background: white !important;
            border: 1px solid #e5e7eb !important;
          }
          
          .shadow-xl,
          .shadow-lg {
            box-shadow: none !important;
            border: 1px solid #e5e7eb !important;
          }
          
          /* Ensure proper text colors */
          .text-white,
          .text-blue-100,
          .text-blue-200 {
            color: black !important;
          }
          
          /* Adjust spacing for print */
          .space-y-8 > * + * {
            margin-top: 20px !important;
          }
          
          .mb-8 {
            margin-bottom: 20px !important;
          }
          
          .mt-12 {
            margin-top: 30px !important;
          }
          
          /* Ensure tables are readable */
          table {
            width: 100% !important;
            border-collapse: collapse !important;
            font-size: 10pt !important;
          }
          
          th, td {
            border: 1px solid #ddd !important;
            padding: 8px !important;
            text-align: left !important;
          }
          
          th {
            background-color: #f8f9fa !important;
            font-weight: bold !important;
          }
          
          /* Remove decorative elements */
          .backdrop-blur-sm,
          .rounded-3xl,
          .rounded-2xl,
          .rounded-full,
          .rounded-xl {
            border-radius: 4px !important;
          }
          
          /* Ensure all sections are expanded */
          .max-h-0,
          .opacity-0 {
            max-height: none !important;
            opacity: 1 !important;
          }
          
          /* Adjust header for print */
          .bg-gradient-to-r.from-blue-600.to-purple-600 {
            background: #f0f0f0 !important;
            border-bottom: 2px solid #000 !important;
            margin-bottom: 20px !important;
          }
          
          /* Page break control */
          .break-before-page {
            page-break-before: always;
          }
          
          .break-inside-avoid {
            page-break-inside: avoid;
          }
          
          /* Set page margins */
          @page {
            margin: 0.5in;
            size: A4 landscape;
          }
        }
        
        /* Print mode specific styles */
        .print-mode .bg-gradient-to-br {
          background: white !important;
          border: 1px solid #e5e7eb !important;
        }
        
        .print-mode .shadow-lg,
        .print-mode .shadow-xl {
          box-shadow: none !important;
        }
      `}</style>
    </div>
  );
};

export default Reports;