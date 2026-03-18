import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend
} from 'recharts';
import { RefreshCw, Users, UserCheck, UserX, Calendar } from 'lucide-react';
import { fetchAdmissionsData } from './api/analytics';

const StatCard = ({ title, value, icon: Icon }) => {
  let colorClass = 'text-slate-800';
  if (value > 1000) colorClass = 'text-red-500';
  else if (value > 500) colorClass = 'text-orange-500';

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center justify-between transition-transform hover:-translate-y-1 hover:shadow-md">
      <div>
        <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
        <h3 className={`text-4xl font-bold tracking-tight ${colorClass}`}>
          {value.toLocaleString()}
        </h3>
      </div>
      <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
        {Icon && <Icon size={24} />}
      </div>
    </div>
  );
};

export default function AdmissionDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [fromDate, setFromDate] = useState('2023-09-01');
  const [toDate, setToDate] = useState('2023-09-10');

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAdmissionsData();
      setData(result);
      
      // Auto-set dates based on data if available
      if (result?.trendData?.length > 0) {
          setFromDate(result.trendData[0].date);
          setToDate(result.trendData[result.trendData.length - 1].date);
      }
    } catch (err) {
      setError("Failed to fetch dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredTrendData = useMemo(() => {
    if (!data?.trendData) return [];
    
    return data.trendData.filter(item => {
      const itemDate = new Date(item.date);
      const start = fromDate ? new Date(fromDate) : new Date('2000-01-01');
      const end = toDate ? new Date(toDate) : new Date('2100-01-01');
      return itemDate >= start && itemDate <= end;
    });
  }, [data, fromDate, toDate]);

  if (loading && !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading admission metrics...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="bg-red-50 text-red-500 p-6 rounded-2xl max-w-md text-center">
          <p className="font-semibold mb-2">Error</p>
          <p className="text-sm mb-4">{error}</p>
          <button 
            onClick={loadData}
            className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 tracking-tight">University Admissions</h1>
            <p className="text-slate-500 text-sm mt-1">Analytics and application metrics overview.</p>
          </div>
          
          <button 
            onClick={loadData} 
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 shadow-sm rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            {loading ? "Refreshing..." : "Refresh Data"}
          </button>
        </div>

        {/* Top Cards */}
        {data && data.metrics ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Total Applicants" value={data.metrics.totalApplicants} icon={Users} />
                <StatCard title="Verified Applications" value={data.metrics.verifiedApplicants} icon={UserCheck} />
                <StatCard title="Rejected Applications" value={data.metrics.rejectedApplicants} icon={UserX} />
            </div>
        ) : (
            <div className="py-8 text-center text-slate-500 bg-white rounded-2xl border border-dashed border-slate-200">
                No metric data available.
            </div>
        )}

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Applications per Program */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-[450px]">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-slate-800">Applications per Program</h2>
              <p className="text-sm text-slate-500">Distribution across major departments</p>
            </div>
            <div className="flex-1 w-full min-h-0 bg-slate-50/50 rounded-xl p-4">
              {data?.programData?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.programData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis 
                      dataKey="program" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: '#64748b', fontSize: 12}} 
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: '#64748b', fontSize: 12}}
                    />
                    <Tooltip 
                      cursor={{fill: '#f1f5f9'}}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar 
                      dataKey="applicants" 
                      fill="#3b82f6" 
                      radius={[6, 6, 0, 0]}
                      barSize={40}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400">
                    No program data available.
                </div>
              )}
            </div>
          </div>

          {/* Application Trends */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-[450px]">
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-800">Application Trends</h2>
                <p className="text-sm text-slate-500">Daily submission volume over time</p>
              </div>
              
              <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                <Calendar size={14} className="text-slate-400 ml-1" />
                <input 
                  type="date" 
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  onClick={(e) => e.target.showPicker && e.target.showPicker()}
                  className="bg-transparent text-sm text-slate-600 outline-none w-[110px] cursor-pointer"
                />
                <span className="text-slate-300">-</span>
                <input 
                  type="date" 
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  onClick={(e) => e.target.showPicker && e.target.showPicker()}
                  className="bg-transparent text-sm text-slate-600 outline-none w-[110px] cursor-pointer"
                />
              </div>
            </div>
            
            <div className="flex-1 w-full min-h-0 bg-slate-50/50 rounded-xl p-4">
              {filteredTrendData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={filteredTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: '#64748b', fontSize: 12}} 
                      dy={10}
                      tickFormatter={(val) => {
                        const d = new Date(val);
                        return `${d.getMonth()+1}/${d.getDate()}`;
                      }}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: '#64748b', fontSize: 12}}
                    />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      labelFormatter={(val) => `Date: ${val}`}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="applications" 
                      stroke="#8b5cf6" 
                      strokeWidth={3}
                      dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400">
                    No trend data available for selected date range.
                </div>
              )}
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
