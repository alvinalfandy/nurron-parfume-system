'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Download, LogOut, TrendingUp, Package } from 'lucide-react';
import api from '@/lib/api';
import { logout } from '@/lib/auth';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ReportData {
    totalRevenue: number;
    totalOrders: number;
    topProducts: Array<{
        productName: string;
        totalSold: number;
        revenue: number;
    }>;
}

export default function AdminReportsPage() {
    const router = useRouter();
    const [report, setReport] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReport();
    }, []);

    const fetchReport = async () => {
        try {
            const { data } = await api.get('/reports/dashboard');
            setReport(data);
        } catch (error) {
            console.error('Error:', error);
            // Set dummy data if API fails
            setReport({
                totalRevenue: 0,
                totalOrders: 0,
                topProducts: []
            });
        } finally {
            setLoading(false);
        }
    };

    const handleExport = async () => {
        try {
            const response = await api.get('/reports/export/sales', { responseType: 'blob' });
            // FORCE MIME TYPE
            const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `laporan-sales-${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            // Delay clean up
            setTimeout(() => window.URL.revokeObjectURL(url), 100);
        } catch (error) {
            console.error(error);
            alert('Gagal export CSV');
        }
    };

    const handleExportPdf = async () => {
        try {
            console.log('Starting PDF Export...');
            // Fetch full data for report
            const { data: salesData } = await api.get('/reports/sales');
            const summary = report;
            console.log('Data fetched:', salesData.length, 'records');

            // Initialize jsPDF
            // @ts-ignore
            const doc = new jsPDF();
            console.log('jsPDF initialized');

            // 1. Header with Logo Style
            doc.setFillColor(66, 32, 6); // Amber-950 (Brand Color)
            doc.rect(0, 0, 210, 40, 'F');

            doc.setTextColor(255, 255, 255);
            doc.setFontSize(24);
            doc.setFont('times', 'italic'); // Serif style
            doc.text('Nurron Parfume', 20, 20); // Logo text

            doc.setFontSize(14);
            doc.setFont('helvetica', 'normal');
            doc.text('Laporan Penjualan', 20, 32);

            doc.setFontSize(10);
            const dateStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
            doc.text(`Dicetak: ${dateStr}`, 150, 32);

            // 2. Summary Section
            doc.setTextColor(40, 40, 40);
            doc.setFontSize(14);
            doc.text('Ringkasan', 20, 55);

            // Summary Cards (drawn as rectangles)
            // Card 1: Revenue
            doc.setDrawColor(214, 211, 209); // stone-300
            doc.setFillColor(255, 251, 235); // amber-50
            doc.roundedRect(20, 60, 80, 25, 3, 3, 'FD');

            doc.setFontSize(10);
            doc.setTextColor(120, 53, 15); // amber-900
            doc.text('Total Pendapatan', 25, 70);
            doc.setFontSize(16);
            doc.setFont('helvetica', 'bold');
            doc.text(`Rp ${(summary?.totalRevenue || 0).toLocaleString('id-ID')}`, 25, 80);

            // Card 2: Orders
            doc.setFillColor(239, 246, 255); // blue-50
            doc.roundedRect(110, 60, 80, 25, 3, 3, 'FD');

            doc.setFontSize(10);
            doc.setTextColor(30, 58, 138); // blue-900
            doc.text('Total Pesanan', 115, 70);
            doc.setFontSize(16);
            doc.text(`${summary?.totalOrders || 0} Pesanan`, 115, 80);

            // 3. Detail Table
            doc.setTextColor(40, 40, 40);
            doc.setFontSize(14);
            doc.setFont('helvetica', 'normal');
            doc.text('Rincian Transaksi', 20, 100);

            const tableColumn = ["Order ID", "Tanggal", "Customer", "Status", "Profit", "Total"];
            const tableRows = salesData.map((item: any) => [
                '#' + item.orderId.substring(0, 8),
                new Date(item.createdAt).toLocaleDateString('id-ID'),
                item.customerName,
                item.status,
                `Rp ${item.profit.toLocaleString('id-ID')}`,
                `Rp ${item.totalAmount.toLocaleString('id-ID')}`
            ]);

            console.log('Generating AutoTable...');
            autoTable(doc, {
                startY: 105,
                head: [tableColumn],
                body: tableRows,
                theme: 'grid',
                headStyles: {
                    fillColor: [66, 32, 6], // Amber-950 header
                    textColor: 255,
                    fontStyle: 'bold'
                },
                styles: {
                    fontSize: 10,
                    cellPadding: 4
                },
                alternateRowStyles: {
                    fillColor: [250, 250, 249] // Stone-50 alternate
                },
                foot: [['', '', '', 'Total', '', `Rp ${(summary?.totalRevenue || 0).toLocaleString('id-ID')}`]],
                footStyles: {
                    fillColor: [231, 229, 228], // Stone-200
                    textColor: 0,
                    fontStyle: 'bold'
                }
            });

            // 4. Footer
            // @ts-ignore
            const pageCount = doc.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(8);
                doc.setTextColor(150);
                doc.text('Nurron Parfume Confidential Report', 20, 285);
                doc.text(`Halaman ${i} dari ${pageCount}`, 180, 285);
            }

            console.log('Saving PDF...');
            doc.save(`laporan-sales-${new Date().toISOString().split('T')[0]}.pdf`);
            console.log('PDF Saved!');

        } catch (error: any) {
            console.error('PDF Export Failed:', error);
            // Show more specific error
            alert(`Gagal export PDF: ${error.message || error}`);
        }
    };

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    return (
        <div className="min-h-screen bg-stone-50">
            {/* Navbar */}
            <nav className="bg-white border-b border-stone-200">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex justify-between items-center">
                        <Link href="/admin/dashboard" className="text-2xl font-serif text-amber-900 italic">
                            Nurron Parfume Admin
                        </Link>

                        <div className="flex items-center space-x-8">
                            <Link href="/admin/dashboard" className="text-stone-700 hover:text-amber-900 font-medium">Dashboard</Link>
                            <Link href="/admin/products" className="text-stone-700 hover:text-amber-900 font-medium">Produk</Link>
                            <Link href="/admin/orders" className="text-stone-700 hover:text-amber-900 font-medium">Pesanan</Link>
                            <Link href="/admin/reports" className="text-amber-900 font-medium border-b-2 border-amber-900">Laporan</Link>

                            <button onClick={handleLogout} className="text-stone-500 hover:text-red-600 flex items-center gap-2">
                                <LogOut className="h-4 w-4" />
                                <span className="text-sm">Keluar</span>
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-4xl font-serif text-stone-900">Laporan Penjualan</h1>
                    <div className="flex gap-2">
                        <button
                            onClick={handleExport}
                            className="bg-stone-200 hover:bg-stone-300 text-stone-800 px-4 py-3 rounded-md font-medium transition-colors flex items-center gap-2"
                        >
                            <Download className="h-5 w-5" />
                            CSV
                        </button>
                        <button
                            onClick={handleExportPdf}
                            className="bg-amber-800 hover:bg-amber-900 text-white px-4 py-3 rounded-md font-medium transition-colors flex items-center gap-2"
                        >
                            <Download className="h-5 w-5" />
                            Export PDF
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-20">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-amber-800 border-t-transparent"></div>
                    </div>
                ) : report ? (
                    <>
                        {/* Summary Cards */}
                        <div className="grid md:grid-cols-2 gap-6 mb-8">
                            <div className="bg-white rounded-lg p-6 shadow-sm border-l-4 border-amber-800">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-sm text-stone-600">Total Pendapatan</p>
                                    <TrendingUp className="h-8 w-8 text-amber-800" />
                                </div>
                                <p className="text-4xl font-bold text-stone-900">
                                    Rp {(report.totalRevenue || 0).toLocaleString('id-ID')}
                                </p>
                            </div>

                            <div className="bg-white rounded-lg p-6 shadow-sm border-l-4 border-blue-600">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-sm text-stone-600">Total Pesanan</p>
                                    <Package className="h-8 w-8 text-blue-600" />
                                </div>
                                <p className="text-4xl font-bold text-stone-900">{report.totalOrders || 0}</p>
                            </div>
                        </div>

                        {/* Top Products */}
                        {report.topProducts && report.topProducts.length > 0 ? (
                            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-stone-200">
                                    <h2 className="text-2xl font-serif text-stone-900">Produk Terlaris</h2>
                                </div>
                                <table className="w-full">
                                    <thead className="bg-stone-50 border-b border-stone-200">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-stone-700">Nama Produk</th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-stone-700">Terjual</th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-stone-700">Pendapatan</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-stone-200">
                                        {report.topProducts.map((product, index) => (
                                            <tr key={index} className="hover:bg-stone-50">
                                                <td className="px-6 py-4 font-medium text-stone-900">{product.productName}</td>
                                                <td className="px-6 py-4 text-stone-700">{product.totalSold} unit</td>
                                                <td className="px-6 py-4 text-amber-800 font-bold">
                                                    Rp {(product.revenue || 0).toLocaleString('id-ID')}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="bg-white rounded-lg p-12 text-center shadow-sm">
                                <Package className="h-16 w-16 text-stone-300 mx-auto mb-4" />
                                <p className="text-stone-600 text-lg">Belum ada data penjualan</p>
                                <p className="text-stone-500 text-sm mt-2">Data akan muncul setelah ada transaksi yang selesai</p>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="bg-white rounded-lg p-12 text-center shadow-sm">
                        <p className="text-stone-600 text-lg">Tidak ada data tersedia</p>
                    </div>
                )}
            </div>
        </div>
    );
}
