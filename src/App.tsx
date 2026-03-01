import React, { useState, useMemo, useEffect } from 'react';
import { 
  Calculator, 
  FileText, 
  Download, 
  Info, 
  User, 
  Home, 
  Euro, 
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Users,
  ChevronDown,
  Plus,
  Trash2,
  Percent,
  X,
  Shield,
  Link
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import QRCode from 'qrcode';
import { 
  calculateBuyerTaxes, 
  calculateSellerTaxes, 
  BuyerProfile, 
  SellerProfile 
} from './utils/taxCalculations';
import { validateSpanishID } from './utils/validation';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Logo Colors
const COLORS = {
  blue: '#006BB6',
  yellow: '#FFB400',
  red: '#E30613',
  slate: {
    900: '#0f172a',
    800: '#1e293b',
    500: '#64748b',
    200: '#e2e8f0',
    100: '#f1f5f9',
    50: '#f8fafc'
  }
};

export default function App() {
  // App State
  const [activeTab, setActiveTab] = useState<'buyer' | 'seller'>('buyer');
  const [propertyPrice, setPropertyPrice] = useState<number>(200000);
  const [propertyAddress, setPropertyAddress] = useState<string>('Rúa de Urzaiz, Vigo');
  const [propertyUrl, setPropertyUrl] = useState<string>('');
  const [commissionPercentage, setCommissionPercentage] = useState<number>(3);
  const [showExportOptions, setShowExportOptions] = useState(false);
  const [showLegalNotice, setShowLegalNotice] = useState(false);
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);
  
  // Personal Data
  const [buyerData, setBuyerData] = useState([{ name: '', id: '' }]);
  const [sellerData, setSellerData] = useState([{ name: '', id: '' }]);
  
  // Buyer State
  const [buyerProfile, setBuyerProfile] = useState<BuyerProfile>({
    age: 30,
    isLargeFamily: false,
    hasDisability: false,
    isMainResidence: true,
    income: 25000,
    isNewConstruction: false,
    isSocialHousing: false,
  });

  // Seller State
  const [sellerProfile, setSellerProfile] = useState<SellerProfile>({
    purchasePrice: 150000,
    purchaseDate: '2015-01-01',
    salePrice: 200000,
    saleDate: new Date().toISOString().split('T')[0],
    expensesPurchase: 15000,
    expensesSale: 5000,
    isMainResidence: true,
    age: 45,
    reinvestingInMainResidence: false,
  });

  // Calculations
  const commissionAmount = useMemo(() => (propertyPrice * commissionPercentage / 100) * 1.21, [propertyPrice, commissionPercentage]);
  const buyerResults = useMemo(() => calculateBuyerTaxes(propertyPrice, buyerProfile), [propertyPrice, buyerProfile]);
  const sellerResults = useMemo(() => {
    const results = calculateSellerTaxes({ ...sellerProfile, salePrice: propertyPrice });
    return {
      ...results,
      total: results.total + commissionAmount,
      commission: commissionAmount
    };
  }, [propertyPrice, sellerProfile, commissionAmount]);

  const generatePDF = async (type: 'all' | 'buyer' | 'seller') => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    
    // Generate QR Code if URL is provided
    let qrDataUrl = '';
    if (propertyUrl) {
      qrDataUrl = await QRCode.toDataURL(propertyUrl);
    }

    // Load Logo
    let logoImg: HTMLImageElement | null = null;
    try {
      logoImg = await new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.src = '/logo.png';
        img.onload = () => resolve(img);
        img.onerror = (e) => reject(e);
      });
    } catch (e) {
      console.warn('Could not load logo.png for PDF', e);
    }

    const drawHeader = (title: string) => {
      // Header Background (Light Grey)
      doc.setFillColor(COLORS.slate[100]);
      doc.rect(0, 0, pageWidth, 45, 'F');
      
      if (logoImg) {
        const imgHeight = 25;
        const imgWidth = (logoImg.width / logoImg.height) * imgHeight;
        doc.addImage(logoImg, 'PNG', 15, 10, imgWidth, imgHeight);
      } else {
        // Fallback Logo Design
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(15, 10, 25, 25, 5, 5, 'F');
        
        // Red dot
        doc.setFillColor(COLORS.red);
        doc.circle(27.5, 19, 7, 'F');
        // Yellow bar
        doc.setFillColor(COLORS.yellow);
        doc.rect(23, 24, 9, 5, 'F');
        
        doc.setTextColor(COLORS.slate[900]);
        doc.setFontSize(32);
        doc.setFont('helvetica', 'bold');
        doc.text('Alfa', 45, 32);
      }
      
      doc.setTextColor(COLORS.slate[900]);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('Alfa Vigo Centro', pageWidth - 20, 15, { align: 'right' });
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text('info@alfavigocentro.com', pageWidth - 20, 20, { align: 'right' });
      doc.text('+34 986 205 985 / +34 696 421 446', pageWidth - 20, 25, { align: 'right' });
      doc.text('Rúa Tarragona 39 local 03, 36211 Vigo', pageWidth - 20, 30, { align: 'right' });
      
      doc.setTextColor(COLORS.slate[800]);
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text(title, 20, 65);
      
      // Blue-Grey line under title
      doc.setDrawColor(COLORS.slate[800]);
      doc.setLineWidth(1);
      doc.line(20, 70, 80, 70);
    };

    const drawFooter = () => {
      const footerY = pageHeight - 15;
      doc.setDrawColor(230, 230, 230);
      doc.setLineWidth(0.5);
      doc.line(20, footerY - 5, pageWidth - 20, footerY - 5);
      
      doc.setFontSize(7);
      doc.setTextColor(160, 160, 160);
      doc.setFont('helvetica', 'normal');
      
      const leftText = 'Este documento es una estimación informativa basada en la normativa vigente en Galicia.';
      const rightText = 'Alfa Vigo Centro - Especialistas en gestión patrimonial y asesoramiento inmobiliario.';
      
      doc.text(leftText, 20, footerY);
      doc.text(rightText, 20, footerY + 5);
    };

    const drawPropertyInfo = (y: number) => {
      doc.setTextColor(COLORS.slate[900]);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Detalles del Inmueble', 20, y);
      
      // Info box
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(20, y + 5, pageWidth - 40, 35, 3, 3, 'F');
      doc.setDrawColor(COLORS.slate[200]);
      doc.setLineWidth(0.2);
      doc.roundedRect(20, y + 5, pageWidth - 40, 35, 3, 3, 'S');
      
      doc.setFontSize(10);
      doc.setTextColor(COLORS.slate[500]);
      doc.text('DIRECCIÓN:', 25, y + 15);
      doc.text('PRECIO DE VENTA:', 25, y + 25);
      doc.text('FECHA DE EMISIÓN:', 25, y + 35);
      
      doc.setTextColor(COLORS.slate[900]);
      doc.setFont('helvetica', 'bold');
      doc.text(propertyAddress, 65, y + 15);
      doc.text(`${propertyPrice.toLocaleString()} €`, 65, y + 25);
      doc.text(new Date().toLocaleDateString('es-ES'), 65, y + 35);
      
      // QR Code
      if (qrDataUrl) {
        doc.addImage(qrDataUrl, 'PNG', pageWidth - 55, y + 7, 30, 30);
        doc.setFontSize(7);
        doc.setTextColor(COLORS.slate[500]);
        doc.text('Escanear para ver anuncio', pageWidth - 55, y + 38);
      }
    };

    if (type === 'all' || type === 'buyer') {
      drawHeader('Estudio de Gastos - Comprador');
      drawPropertyInfo(85);
      
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(COLORS.slate[900]);
      doc.text('Titulares de la Compra:', 20, 135);
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(COLORS.slate[800]);
      buyerData.forEach((buyer, index) => {
        const validation = validateSpanishID(buyer.id);
        const idLabel = validation.isValid ? validation.type : 'DNI/NIE';
        doc.text(`${index + 1}. ${buyer.name || 'N/A'} (${idLabel}: ${buyer.id || 'N/A'})`, 25, 142 + (index * 6));
      });

      const buyerTableY = 142 + (buyerData.length * 6) + 10;
      
      const buyerBody = [
        [
          buyerResults.type, 
          buyerResults.details, 
          `${buyerResults.total.toLocaleString()} €`
        ],
        [
          'Gastos de Notaría', 
          'Aranceles notariales (Est. 0.5%)', 
          `${(propertyPrice * 0.005).toLocaleString()} €`
        ],
        [
          'Registro de la Propiedad', 
          'Inscripción registral (Est. 0.3%)', 
          `${(propertyPrice * 0.003).toLocaleString()} €`
        ],
        [
          'Gestoría', 
          'Tramitación y liquidación (Est.)', 
          '450 €'
        ]
      ];

      const totalBuyerExpenses = buyerResults.total + (propertyPrice * 0.008) + 450;

      autoTable(doc, {
        startY: buyerTableY,
        head: [['Concepto', 'Descripción / Tipo Aplicado', 'Importe']],
        body: buyerBody,
        theme: 'grid',
        headStyles: { 
          fillColor: COLORS.slate[800], 
          textColor: 255, 
          fontSize: 10, 
          fontStyle: 'bold',
          halign: 'center'
        },
        columnStyles: {
          0: { cellWidth: 50, fontStyle: 'bold' },
          1: { cellWidth: 'auto' },
          2: { cellWidth: 35, halign: 'right', fontStyle: 'bold' }
        },
        styles: { fontSize: 9, cellPadding: 5 },
        alternateRowStyles: { fillColor: [250, 250, 250] }
      });

      const finalTableY = (doc as any).lastAutoTable.finalY;
      
      doc.setFillColor(COLORS.slate[800]);
      doc.rect(pageWidth - 90, finalTableY + 5, 70, 12, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('TOTAL GASTOS:', pageWidth - 85, finalTableY + 13);
      doc.text(`${totalBuyerExpenses.toLocaleString()} €`, pageWidth - 25, finalTableY + 13, { align: 'right' });

      // Position summary at the bottom area of the page
      const summaryY = pageHeight - 50;
      doc.setTextColor(COLORS.slate[900]);
      doc.setFontSize(12);
      doc.text('INVERSIÓN TOTAL ESTIMADA:', 20, summaryY);
      doc.setFontSize(18);
      doc.text(`${(propertyPrice + totalBuyerExpenses).toLocaleString()} €`, 20, summaryY + 10);

      drawFooter();
    }

    if (type === 'all' || type === 'seller') {
      if (type === 'all') {
        doc.addPage();
      }
      drawHeader('Estudio de Gastos - Vendedor');
      drawPropertyInfo(85);
      
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(COLORS.slate[900]);
      doc.text('Titulares de la Venta:', 20, 135);
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(COLORS.slate[800]);
      sellerData.forEach((seller, index) => {
        const validation = validateSpanishID(seller.id);
        const idLabel = validation.isValid ? validation.type : 'DNI/NIE';
        doc.text(`${index + 1}. ${seller.name || 'N/A'} (${idLabel}: ${seller.id || 'N/A'})`, 25, 142 + (index * 6));
      });

      const sellerTableY = 142 + (sellerData.length * 6) + 10;
      
      const sellerBody = [
        [
          'IRPF (Ganancia)', 
          sellerResults.isExempt ? 'Exento por reinversión o edad' : 'Escala estatal/autonómica sobre beneficio', 
          `${sellerResults.irpf.toLocaleString()} €`
        ],
        [
          'Plusvalía Municipal', 
          'IIVTNU - Valor fijo estimado', 
          `${sellerResults.plusvalia.toLocaleString()} €`
        ],
        [
          'Honorarios Alfa', 
          `${commissionPercentage}% sobre precio de venta + 21% IVA`, 
          `${sellerResults.commission.toLocaleString()} €`
        ],
        [
          'Certificado Energético', 
          'Tramitación y registro (Est.)', 
          '150 €'
        ]
      ];

      const totalSellerExpenses = sellerResults.total + 150;

      autoTable(doc, {
        startY: sellerTableY,
        head: [['Concepto', 'Descripción / Detalle', 'Importe']],
        body: sellerBody,
        theme: 'grid',
        headStyles: { 
          fillColor: COLORS.slate[800], 
          textColor: 255, 
          fontSize: 10, 
          fontStyle: 'bold',
          halign: 'center'
        },
        columnStyles: {
          0: { cellWidth: 50, fontStyle: 'bold' },
          1: { cellWidth: 'auto' },
          2: { cellWidth: 35, halign: 'right', fontStyle: 'bold' }
        },
        styles: { fontSize: 9, cellPadding: 5 },
        alternateRowStyles: { fillColor: [250, 250, 250] }
      });

      const finalTableY = (doc as any).lastAutoTable.finalY;
      
      doc.setFillColor(COLORS.slate[800]);
      doc.rect(pageWidth - 90, finalTableY + 5, 70, 12, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('TOTAL GASTOS:', pageWidth - 85, finalTableY + 13);
      doc.text(`${totalSellerExpenses.toLocaleString()} €`, pageWidth - 25, finalTableY + 13, { align: 'right' });

      // Position summary at the bottom area of the page
      const summaryY = pageHeight - 50;
      doc.setTextColor(COLORS.slate[900]);
      doc.setFontSize(12);
      doc.text('NETO ESTIMADO A PERCIBIR:', 20, summaryY);
      doc.setFontSize(18);
      doc.text(`${(propertyPrice - totalSellerExpenses).toLocaleString()} €`, 20, summaryY + 10);

      drawFooter();
    }

    doc.save(`Alfa_Tasas_${type}_${new Date().getTime()}.pdf`);
    setShowExportOptions(false);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 font-sans selection:bg-blue-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative h-14 w-auto flex items-center justify-center">
              <img src="/logo.png" alt="Alfa Inmobiliaria" className="h-full w-auto object-contain" referrerPolicy="no-referrer" />
            </div>
            <div>
              <h1 className="font-black text-3xl tracking-tighter text-[#006BB6] leading-none">Alfa</h1>
              <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500 font-black mt-1">Vigo Centro · TASAS</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 relative">
            <a 
              href="/codigo-fuente.zip"
              download
              className="flex items-center gap-2 bg-slate-100 text-slate-700 px-5 py-2.5 rounded-xl hover:bg-slate-200 transition-all text-sm font-bold border border-slate-200"
            >
              <Download className="w-4 h-4" />
              Código Fuente
            </a>
            
            <div className="relative">
              <button 
                onClick={() => setShowExportOptions(!showExportOptions)}
                className="flex items-center gap-2 bg-[#006BB6] text-white px-5 py-2.5 rounded-xl hover:bg-[#005a99] transition-all text-sm font-bold shadow-lg shadow-blue-100"
              >
                <Download className="w-4 h-4" />
                Exportar PDF
                <ChevronDown className={cn("w-4 h-4 transition-transform", showExportOptions && "rotate-180")} />
              </button>
              
              <AnimatePresence>
                {showExportOptions && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 p-2 z-[60]"
                  >
                    <button onClick={() => generatePDF('all')} className="w-full text-left px-4 py-3 text-sm hover:bg-slate-50 rounded-xl transition-colors flex items-center gap-3">
                      <FileText className="w-4 h-4 text-blue-600" /> Todo junto
                    </button>
                    <button onClick={() => generatePDF('buyer')} className="w-full text-left px-4 py-3 text-sm hover:bg-slate-50 rounded-xl transition-colors flex items-center gap-3">
                      <User className="w-4 h-4 text-emerald-600" /> Solo Comprador
                    </button>
                    <button onClick={() => generatePDF('seller')} className="w-full text-left px-4 py-3 text-sm hover:bg-slate-50 rounded-xl transition-colors flex items-center gap-3">
                      <FileText className="w-4 h-4 text-amber-600" /> Solo Vendedor
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Inputs */}
          <div className="lg:col-span-7 space-y-6">
            {/* Property Details Card */}
            <section className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-50 rounded-lg">
                  <Home className="w-5 h-5 text-[#006BB6]" />
                </div>
                <h2 className="font-bold text-xl">Datos de la Propiedad</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-slate-600 mb-2 flex items-center gap-2">
                    <MapPin className="w-4 h-4" /> Dirección de la Propiedad
                  </label>
                  <input 
                    type="text"
                    value={propertyAddress}
                    onChange={(e) => setPropertyAddress(e.target.value)}
                    className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    placeholder="Ej. Rúa de Urzaiz, Vigo"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-slate-600 mb-2 flex items-center gap-2">
                    <Link className="w-4 h-4" /> URL del Anuncio (Genera QR en PDF)
                  </label>
                  <input 
                    type="url"
                    value={propertyUrl}
                    onChange={(e) => setPropertyUrl(e.target.value)}
                    className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    placeholder="https://www.idealista.com/inmueble/..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-600 mb-2">Precio de Compraventa</label>
                  <div className="relative">
                    <Euro className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input 
                      type="number" 
                      value={propertyPrice}
                      onChange={(e) => setPropertyPrice(Number(e.target.value))}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#006BB6] outline-none transition-all text-lg font-bold"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-600 mb-2">Comisión Inmobiliaria (%)</label>
                  <div className="relative">
                    <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input 
                      type="number" 
                      value={commissionPercentage}
                      onChange={(e) => setCommissionPercentage(Number(e.target.value))}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#006BB6] outline-none transition-all text-lg font-bold"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 font-bold uppercase">Se aplicará +21% IVA automáticamente</p>
                </div>
              </div>
            </section>

            {/* Personal Data Card */}
            <section className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-emerald-50 rounded-lg">
                  <Users className="w-5 h-5 text-emerald-600" />
                </div>
                <h2 className="font-bold text-xl">Datos Personales</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Buyers Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-emerald-700 uppercase tracking-wider">Compradores</h3>
                    <button 
                      onClick={() => setBuyerData([...buyerData, { name: '', id: '' }])}
                      className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  {buyerData.map((buyer, index) => (
                    <div key={index} className="space-y-2 p-4 bg-slate-50 rounded-2xl border border-slate-100 relative group">
                      {buyerData.length > 1 && (
                        <button 
                          onClick={() => setBuyerData(buyerData.filter((_, i) => i !== index))}
                          className="absolute -right-2 -top-2 p-1 bg-white text-red-500 rounded-full shadow-sm border border-red-100 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                      <input 
                        type="text" 
                        placeholder="Nombre completo"
                        value={buyer.name}
                        onChange={(e) => {
                          const newData = [...buyerData];
                          newData[index].name = e.target.value;
                          setBuyerData(newData);
                        }}
                        className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                      />
                      <div className="relative">
                        <input 
                          type="text" 
                          placeholder="DNI / NIE"
                          value={buyer.id}
                          onChange={(e) => {
                            const newData = [...buyerData];
                            newData[index].id = e.target.value;
                            setBuyerData(newData);
                          }}
                          className={cn(
                            "w-full px-4 py-2 bg-white border rounded-xl focus:ring-2 outline-none text-sm transition-all pr-10",
                            buyer.id ? (validateSpanishID(buyer.id).isValid ? "border-emerald-200 focus:ring-emerald-500" : "border-red-200 focus:ring-red-500") : "border-slate-200 focus:ring-emerald-500"
                          )}
                        />
                        {buyer.id && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            {validateSpanishID(buyer.id).isValid ? (
                              <div className="flex items-center gap-1">
                                <span className="text-[10px] font-bold text-emerald-600">{validateSpanishID(buyer.id).type}</span>
                                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                              </div>
                            ) : (
                              <AlertCircle className="w-4 h-4 text-red-400" />
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Sellers Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-amber-700 uppercase tracking-wider">Vendedores</h3>
                    <button 
                      onClick={() => setSellerData([...sellerData, { name: '', id: '' }])}
                      className="p-1.5 bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-100 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  {sellerData.map((seller, index) => (
                    <div key={index} className="space-y-2 p-4 bg-slate-50 rounded-2xl border border-slate-100 relative group">
                      {sellerData.length > 1 && (
                        <button 
                          onClick={() => setSellerData(sellerData.filter((_, i) => i !== index))}
                          className="absolute -right-2 -top-2 p-1 bg-white text-red-500 rounded-full shadow-sm border border-red-100 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                      <input 
                        type="text" 
                        placeholder="Nombre completo"
                        value={seller.name}
                        onChange={(e) => {
                          const newData = [...sellerData];
                          newData[index].name = e.target.value;
                          setSellerData(newData);
                        }}
                        className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-sm"
                      />
                      <div className="relative">
                        <input 
                          type="text" 
                          placeholder="DNI / NIE"
                          value={seller.id}
                          onChange={(e) => {
                            const newData = [...sellerData];
                            newData[index].id = e.target.value;
                            setSellerData(newData);
                          }}
                          className={cn(
                            "w-full px-4 py-2 bg-white border rounded-xl focus:ring-2 outline-none text-sm transition-all pr-10",
                            seller.id ? (validateSpanishID(seller.id).isValid ? "border-amber-200 focus:ring-amber-500" : "border-red-200 focus:ring-red-500") : "border-slate-200 focus:ring-amber-500"
                          )}
                        />
                        {seller.id && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            {validateSpanishID(seller.id).isValid ? (
                              <div className="flex items-center gap-1">
                                <span className="text-[10px] font-bold text-amber-600">{validateSpanishID(seller.id).type}</span>
                                <CheckCircle2 className="w-4 h-4 text-amber-500" />
                              </div>
                            ) : (
                              <AlertCircle className="w-4 h-4 text-red-400" />
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Tabs */}
            <div className="flex p-1.5 bg-slate-200 rounded-2xl">
              <button 
                onClick={() => setActiveTab('buyer')}
                className={cn(
                  "flex-1 py-3 text-sm font-bold rounded-xl transition-all",
                  activeTab === 'buyer' ? "bg-white text-[#006BB6] shadow-sm" : "text-slate-600 hover:text-slate-900"
                )}
              >
                Perfil Comprador
              </button>
              <button 
                onClick={() => setActiveTab('seller')}
                className={cn(
                  "flex-1 py-3 text-sm font-bold rounded-xl transition-all",
                  activeTab === 'seller' ? "bg-white text-[#006BB6] shadow-sm" : "text-slate-600 hover:text-slate-900"
                )}
              >
                Perfil Vendedor
              </button>
            </div>

            {/* Dynamic Form Content */}
            <AnimatePresence mode="wait">
              {activeTab === 'buyer' ? (
                <motion.section 
                  key="buyer-form"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <label className="flex items-center gap-4 p-4 rounded-2xl border border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors group">
                        <input 
                          type="checkbox" 
                          checked={buyerProfile.isNewConstruction}
                          onChange={(e) => setBuyerProfile({...buyerProfile, isNewConstruction: e.target.checked})}
                          className="w-6 h-6 rounded-lg border-slate-300 text-[#006BB6] focus:ring-[#006BB6]"
                        />
                        <div className="flex flex-col">
                          <span className="text-sm font-bold">Obra Nueva (IVA)</span>
                          <span className="text-[10px] text-slate-500 uppercase font-bold">Impuesto Estatal</span>
                        </div>
                      </label>

                      <label className="flex items-center gap-4 p-4 rounded-2xl border border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors group">
                        <input 
                          type="checkbox" 
                          checked={buyerProfile.isMainResidence}
                          onChange={(e) => setBuyerProfile({...buyerProfile, isMainResidence: e.target.checked})}
                          className="w-6 h-6 rounded-lg border-slate-300 text-[#006BB6] focus:ring-[#006BB6]"
                        />
                        <div className="flex flex-col">
                          <span className="text-sm font-bold">Vivienda Habitual</span>
                          <span className="text-[10px] text-slate-500 uppercase font-bold">Bonificación Galicia</span>
                        </div>
                      </label>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Edad del comprador</label>
                        <input 
                          type="number" 
                          value={buyerProfile.age}
                          onChange={(e) => setBuyerProfile({...buyerProfile, age: Number(e.target.value)})}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#006BB6] outline-none"
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 gap-3">
                        <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
                          <input 
                            type="checkbox" 
                            checked={buyerProfile.isLargeFamily}
                            onChange={(e) => setBuyerProfile({...buyerProfile, isLargeFamily: e.target.checked})}
                            className="w-5 h-5 rounded text-[#006BB6]"
                          />
                          Familia Numerosa
                        </label>
                        <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
                          <input 
                            type="checkbox" 
                            checked={buyerProfile.hasDisability}
                            onChange={(e) => setBuyerProfile({...buyerProfile, hasDisability: e.target.checked})}
                            className="w-5 h-5 rounded text-[#006BB6]"
                          />
                          Discapacidad (≥33%)
                        </label>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-5 bg-blue-50 rounded-2xl border border-blue-100 flex gap-4">
                    <Info className="w-6 h-6 text-[#006BB6] shrink-0" />
                    <p className="text-xs text-blue-900 leading-relaxed font-medium">
                      En Galicia, los menores de 36 años, familias numerosas y personas con discapacidad pueden beneficiarse de un ITP reducido del 3% si se cumplen los límites de patrimonio y renta establecidos por la Xunta.
                    </p>
                  </div>
                </motion.section>
              ) : (
                <motion.section 
                  key="seller-form"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Precio de Adquisición</label>
                      <input 
                        type="number" 
                        value={sellerProfile.purchasePrice}
                        onChange={(e) => setSellerProfile({...sellerProfile, purchasePrice: Number(e.target.value)})}
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Gastos Adquisición (Notaría, ITP...)</label>
                      <input 
                        type="number" 
                        value={sellerProfile.expensesPurchase}
                        onChange={(e) => setSellerProfile({...sellerProfile, expensesPurchase: Number(e.target.value)})}
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors">
                      <input 
                        type="checkbox" 
                        checked={sellerProfile.isMainResidence}
                        onChange={(e) => setSellerProfile({...sellerProfile, isMainResidence: e.target.checked})}
                        className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-sm font-medium">Era su Vivienda Habitual</span>
                    </label>

                    {sellerProfile.isMainResidence && (
                      <div className="pl-8 space-y-3">
                        <label className="flex items-center gap-2 text-sm text-slate-600">
                          <input 
                            type="checkbox" 
                            checked={sellerProfile.reinvestingInMainResidence}
                            onChange={(e) => setSellerProfile({...sellerProfile, reinvestingInMainResidence: e.target.checked})}
                            className="rounded text-indigo-600"
                          />
                          Reinversión en nueva vivienda habitual
                        </label>
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-slate-600">Edad del vendedor:</span>
                          <input 
                            type="number" 
                            value={sellerProfile.age}
                            onChange={(e) => setSellerProfile({...sellerProfile, age: Number(e.target.value)})}
                            className="w-20 px-2 py-1 bg-slate-50 border border-slate-200 rounded outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </motion.section>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-5 space-y-6">
            <div className="sticky top-24">
              <div className="bg-[#006BB6] rounded-[2.5rem] p-10 text-white shadow-2xl shadow-blue-200 overflow-hidden relative">
                {/* Decorative elements */}
                <div className="absolute -right-10 -top-10 w-48 h-48 bg-[#FFB400]/20 rounded-full blur-3xl" />
                <div className="absolute -left-10 -bottom-10 w-48 h-48 bg-[#E30613]/20 rounded-full blur-3xl" />
                
                <h3 className="text-blue-100 font-black text-xs uppercase tracking-[0.25em] mb-8">Resumen de Tasas</h3>
                
                <div className="space-y-10">
                  {/* Buyer Result */}
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-white/10 rounded-lg">
                          <User className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-sm font-bold text-blue-50">Comprador</span>
                      </div>
                      <span className="text-3xl font-black">{buyerResults.total.toLocaleString()} €</span>
                    </div>
                    <div className="grid grid-cols-2 gap-6 text-[11px]">
                      <div>
                        <p className="text-blue-200 font-bold uppercase tracking-wider mb-1">Impuestos ({buyerResults.type})</p>
                        <p className="text-lg font-black">{buyerResults.total.toLocaleString()} €</p>
                      </div>
                      <div>
                        <p className="text-blue-200 font-bold uppercase tracking-wider mb-1">Notaría/Reg. (Est.)</p>
                        <p className="text-lg font-black">{(propertyPrice * 0.01).toLocaleString()} €</p>
                      </div>
                    </div>
                  </div>

                  {/* Seller Result */}
                  <div className="space-y-5 pt-8 border-t border-white/10">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-white/10 rounded-lg">
                          <FileText className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-sm font-bold text-blue-50">Vendedor</span>
                      </div>
                      <span className="text-3xl font-black">{sellerResults.total.toLocaleString()} €</span>
                    </div>
                    <div className="grid grid-cols-2 gap-6 text-[11px]">
                      <div>
                        <p className="text-blue-200 font-bold uppercase tracking-wider mb-1">IRPF Ganancia</p>
                        <p className="text-lg font-black">{sellerResults.isExempt ? 'Exento' : `${sellerResults.irpf.toLocaleString()} €`}</p>
                      </div>
                      <div>
                        <p className="text-blue-200 font-bold uppercase tracking-wider mb-1">Plusvalía (Est.)</p>
                        <p className="text-lg font-black">{sellerResults.plusvalia.toLocaleString()} €</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-blue-200 font-bold uppercase tracking-wider mb-1">Comisión Inmobiliaria (+IVA)</p>
                        <p className="text-lg font-black">{sellerResults.commission.toLocaleString()} €</p>
                      </div>
                    </div>
                  </div>

                  {/* Total Operation */}
                  <div className="pt-8 mt-8 border-t border-white/20">
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-xs text-blue-200 font-black uppercase tracking-widest mb-2">Coste Total Impuestos</p>
                        <p className="text-5xl font-black tracking-tighter">{(buyerResults.total + sellerResults.total).toLocaleString()} €</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Indicators */}
              <div className="mt-6 space-y-3">
                {buyerResults.total < propertyPrice * 0.05 && (
                  <div className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-sm">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>¡Beneficio aplicado! El comprador califica para tipos reducidos en Galicia.</span>
                  </div>
                )}
                {sellerResults.isExempt && (
                  <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-100 rounded-xl text-blue-800 text-sm">
                    <Info className="w-5 h-5 shrink-0" />
                    <span>Vendedor exento de IRPF por reinversión o edad (≥65 años).</span>
                  </div>
                )}
                {!sellerResults.isExempt && sellerResults.profit > 0 && (
                  <div className="flex items-center gap-3 p-3 bg-amber-50 border border-amber-100 rounded-xl text-amber-800 text-sm">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <span>Existe ganancia patrimonial sujeta a IRPF.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-4 py-16 border-t border-slate-200 mt-20">
        <div className="flex flex-col md:flex-row justify-between items-start gap-12">
          <div className="max-w-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-[#006BB6] rounded-lg flex items-center justify-center text-white font-bold">A</div>
              <h4 className="font-black text-slate-900 tracking-tight">Alfa Vigo Centro</h4>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed font-medium">
              Herramienta profesional de cálculo fiscal inmobiliario para Galicia. 
              Especialistas en gestión patrimonial y asesoramiento en compraventa.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-12">
            <div>
              <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Oficina</h5>
              <ul className="text-sm text-slate-600 space-y-3 font-medium">
                <li>Rúa Tarragona 39</li>
                <li>Local 03, 36211</li>
                <li>Vigo, Pontevedra</li>
              </ul>
            </div>
            <div>
              <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Contacto</h5>
              <ul className="text-sm text-slate-600 space-y-3 font-medium">
                <li className="text-[#006BB6]">info@alfavigocentro.com</li>
                <li>+34 986 205 985</li>
                <li>+34 696 421 446</li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-16 pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
          <div>© {new Date().getFullYear()} Alfa Vigo Centro</div>
          <div className="flex gap-8">
            <span 
              onClick={() => setShowLegalNotice(true)}
              className="hover:text-[#006BB6] cursor-pointer"
            >
              Aviso Legal
            </span>
            <span 
              onClick={() => setShowPrivacyPolicy(true)}
              className="hover:text-[#006BB6] cursor-pointer"
            >
              Privacidad
            </span>
          </div>
        </div>
      </footer>

      <LegalNoticeModal 
        isOpen={showLegalNotice} 
        onClose={() => setShowLegalNotice(false)} 
      />
      <PrivacyPolicyModal 
        isOpen={showPrivacyPolicy} 
        onClose={() => setShowPrivacyPolicy(false)} 
      />
    </div>
  );
}

const LegalNoticeModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-4xl max-h-[80vh] bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="p-8 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-[#006BB6]" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">Aviso Legal</h2>
                  <p className="text-sm text-slate-500 font-medium">Información legal y condiciones de uso</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-3 hover:bg-slate-100 rounded-2xl transition-colors"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto text-sm text-slate-600 leading-relaxed space-y-6">
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <p className="mb-4 font-bold text-slate-800">Con la finalidad de dar cumplimiento al artículo 10 de la Ley 34/2002 de Servicios de la Sociedad de la Información y Comercio Electrónico, informamos al usuario de nuestros datos:</p>
                <ul className="space-y-2">
                  <li><span className="font-bold text-slate-700">Nombre:</span> Inversiones Peke & Vila, S.L., (en adelante Alfa Inmobiliaria)</li>
                  <li><span className="font-bold text-slate-700">CIF:</span> B21643259</li>
                  <li><span className="font-bold text-slate-700">Domicilio social:</span> Rua Tarragona nº 39, Lc. , 36211 - Vigo (Pontevedra)</li>
                  <li><span className="font-bold text-slate-700">Email:</span> info@alfavigocentro.com</li>
                  <li><span className="font-bold text-slate-700">Teléfono:</span> +34 986 205 985 / +34 696 421 446</li>
                  <li><span className="font-bold text-slate-700">Web:</span> www.alfavigocentro.com (en adelante Web Site)</li>
                  <li><span className="font-bold text-slate-700">Inscrita en el Registro Mercantil de:</span> Pontevedra, IRUS 1000444905457, hoja PO74686.</li>
                </ul>
              </div>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">1. AVISO LEGAL:</h3>
                <p>El presente aviso e información legales (en adelante Aviso Legal) regula el uso del servicio del Web Site, que ALFA INMOBILIARIA pone a disposición de los usuarios de Internet.</p>
                <p className="mt-4">Las Condiciones de Uso y Avisos son aplicables al Sitio y no se aplican a contenidos de terceros, poniéndose a su disposición siempre que acepten íntegramente los términos, condiciones y avisos contenidos en el presente Aviso Legal. El uso del Web Site se interpretará como una aceptación de todos los referidos términos, condiciones y avisos.</p>
                <p className="mt-4">La información contenida en la Web Site sobre cada uno de los inmuebles y promociones es la que facilitan las inmobiliarias (en adelante oficinas Alfa u oficinas franquiciadas Alfa) e incluye imágenes, planos, mapas, infografías de proyectos realizados, proyectos en ejecución o futuros proyectos, fotografías, etc. Todos los datos que el servicio proporciona, salvo errores tipográficos, proceden directamente de ALFA INMOBILIARIA y/o oficinas Alfa siendo cada uno los responsables de su veracidad, no constituyendo esa información documento contractual alguno.</p>
                <p className="mt-4">Cada inmueble está directamente relacionado y vinculado con la oficina alfa o empresa que comercializa el inmueble. Por lo tanto, toda la información relativa al Real Decreto 515/1989 del 21 de abril (Protección de los consumidores en cuanto a la información a suministrar en la compraventa y arrendamiento de viviendas) se encuentra a disposición del público en las oficinas de las inmobiliarias correspondientes. Por tanto, a través de la Web Site usted podrá obtener: Información relacionada sobre, productos, servicios y precios, siendo dicha información meramente informativa, y no constituyendo una oferta contractual. Información actualizada, por lo que dicha información puede variar con frecuencia. Se aconseja la visión de las fichas de inmuebles antes de efectuar cualquier operación de compra o transmisión de la propiedad sobre un inmueble.</p>
                <p className="mt-4">ALFA INMOBILIARIA emplea toda su diligencia en comprobar la veracidad de los datos que proporcionan las inmobiliarias de la red alfa, pero no se responsabiliza de la veracidad de los mismos, siendo las agencias que comercialicen el inmueble o producto, de forma individual las únicas responsables de la misma, así como de los datos, planos, fotografías, imágenes y demás elementos que éstas empleen para la comercialización del inmueble a través de la citada página, siendo por tanto las únicas responsables de los daños y perjuicios que puedan derivarse frente a terceros.</p>
                <p className="mt-4">En todo caso, ALFA INMOBILIARIA no garantiza la fiabilidad de tales datos, ya que los mismos pueden estar sujetos a algún tipo de error. ALFA INMOBILIARIA no se responsabiliza de la existencia de embargos, censos y cualesquiera otras cargas a que puedan estar afectos los inmuebles incluidos en el sitio Web.</p>
                <p className="mt-4">ALFA INMOBILIARIA no se responsabiliza de la información, productos, contenidos y servicios de otras webs que se puedan enlazar, directa o indirectamente, a través de la Web Site.</p>
                <p className="mt-4">ALFA INMOBILIARIA se reserva el derecho de modificar, limitar o cancelar el acceso y los contenidos de su Web cuando lo estime oportuno, no responsabilizándose de las posibles discrepancias que pudieran surgir entre la versión de sus documentos impresos, y la versión electrónica de los mismos.</p>
                <p className="mt-4">ALFA INMOBILIARIA, salvo previa autorización, prohíbe la reproducción, copia, uso, distribución, comercialización o cualquier actividad que se pueda realizar con los contenidos de su página Web.</p>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">2. CONFIDENCIALIDAD Y PROTECCIÓN DE DATOS:</h3>
                <p>ALFA INMOBILIARIA conforme al Reglamento (UE) 2016/679 del Parlamento Europeo y del Consejo, de 27 de abril de 2016, relativo a la protección de las personas físicas en lo que respecta al tratamiento de datos personales y a la libre circulación de estos datos (en adelante “RGPD”), ha adoptado las medidas y niveles de seguridad de protección de datos exigidos.</p>
                <p className="mt-4">La visita a esta Web Site no supone que el usuario esté obligado a facilitar ninguna información sobre sí mismo. En el caso de que proporcione el usuario alguna información de carácter personal, los datos recogidos en este Web Site serán utilizados y a la libre circulación de estos datos (en adelante, “RGPD”), serán tratados con la finalidad de (i) realizar una correcta gestión de la relación, así como la gestión administrativa, económica y comercial, (ii) atender sus consultas y solicitudes, (iii) realizar un control de calidad sobre nuestros productos y servicios, (iv) remitirle comunicaciones personales y obsequios dirigidos a nuestros clientes, (v) realización de encuestas de opinión y fines estadísticos, ya para informarle periódicamente de novedades, productos y servicios tanto por medios escritos como electrónicos, (vi) cumplimiento de normativas en materia de prevención de blanqueo de capitales y financiación del terrorismo.</p>
                <p className="mt-4">La cumplimentación del formulario en la oficina o a través de la Web Site y el envío de correos y correos electrónicos u otras comunicaciones a ALFA INMOBILIARIA implica el consentimiento expreso del usuario a la inclusión de sus datos de carácter personal en el referido fichero automatizado de ALFA INMOBILIARIA, con una finalidad comercial, financiera, de personalización, operativa y estadística y actividades propias de su objeto social, autorizando expresamente a ALFA INMOBILIARIA para la extracción, almacenamiento de datos y estudios de marketing al objeto de adecuar sus ofertas al perfil particular acorde a nuestra Política de Privacidad en la web.</p>
                <p className="mt-4">ALFA INMOBILIARIA podrá conservar sus datos una vez finalizada toda la relación con el usuario para cumplir obligaciones legales, procediendo a la cancelación de los datos recogidos cuando dejen de ser necesarios o pertinentes para la finalidad para la que hubiesen sido recabados o registrados. En el caso de que los datos recogidos se utilizasen para una finalidad distinta para la cual hubiesen sido recabados o recogidos se requerirá el consentimiento previo de los interesados.</p>
                <p className="mt-4">ALFA INMOBILIARIA ha adoptado las medidas técnicas y organizativas necesarias para garantizar la seguridad e integridad de los datos, así como para evitar su alteración, perdida, tratamiento o acceso no autorizado. Los usuarios cuyos datos sean objeto de tratamiento podrán ejercitar gratuitamente los derechos de oposición, acceso e información, rectificación, cancelación de sus datos y revocación de su autorización sin efectos retroactivos en los términos especificados en la Política de Privacidad.</p>
                <p className="mt-4">El acceso a este Web Site puede implicar la utilización de cookies. Las cookies son pequeñas cantidades de información que se almacenan en el navegador utilizado por cada usuario para que el servidor recuerde cierta información que posteriormente únicamente el servidor que la implementó leerá. Las cookies tienen, generalmente, una duración limitada en el tiempo. Ninguna cookie permite que pueda contactarse con el número de teléfono del usuario, su dirección de correo electrónico o con cualquier otro medio de contacto.</p>
                <p className="mt-4">Ninguna cookie puede extraer información del disco duro del usuario o robar información personal. La única manera de que la información privada de un usuario forme parte del archivo cookie es que el usuario dé personalmente esa información al servidor. Aquellos usuarios que no deseen recibir cookies o quieran ser informados de su fijación pueden configurar su navegador a tal efecto.</p>
                <p className="mt-4">ALFA INMOBILIARIA se reserva el derecho de modificar en cualquier momento la presente política de privacidad sin necesidad de aviso previo de conformidad con la normativa vigente.</p>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">3. DERECHOS DE AUTOR:</h3>
                <p>Esta Web Site, incluyendo sin carácter exclusivo el texto, software, contenido, fotografías, iconos, iconos de botones, archivos de audio en cualquiera de sus formatos, archivos de video en cualquiera de sus formatos, material audiovisual y gráficos, está protegida por marcas, derechos de autor y otros derechos legítimos registrados, de acuerdo con los tratados internacionales en los que España es parte y otros derechos de propiedad y leyes del reino de España.</p>
                <p className="mt-4">Una parte de las imágenes utilizadas en este sitio Web no son propiedad ALFA INMOBILIARIA, sino que son enviadas directamente por los usuarios o inmobiliarias. Si alguna de estas imágenes estuviera sujeta a derechos de autor, o a algún otro tipo de derecho que impida su publicación en esta Web, una vez que ALFA INMOBILIARIA tenga conocimiento del hecho, procederá a la retirada inmediata de la imagen protegida por los derechos pertinentes.</p>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">4. USO DEL SITIO WEB:</h3>
                <p>Esta Web Site es única y exclusivamente para uso personal de los usuarios. Se prohíbe su modificación, reproducción, duplicación, copia, distribución, venta, reventa y demás formas de explotación con fines comerciales o no. Usted se compromete a no utilizar este sitio Web para fines ileales o prohibidos.</p>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">5. RESTRICCIONES DE USO:</h3>
                <p>Usted no puede utilizar el servicio para fines ilícitos. Acepta usar el servicio sólo para su uso personal no lucrativo. Asimismo, acepta no usar, transferir, distribuir o disponer de la información incluida en el servicio de forma que compita de manera desleal con ALFA INMOBILIARIA y las inmobiliarias pertenecientes a su red. Igualmente Reconoce que el servicio ha sido desarrollado, compilado, preparado, revisado, seleccionado y conformado por ALFA INMOBILIARIA. Acepta proteger los derechos de autor de ALFA INMOBILIARIA, así como informar a ésta por escrito y de manera oportuna, si observa un uso no autorizado o adecuado del servicio por terceros o violaciones de derechos de autor, marcas registradas y otros derechos que el servicio pudiera estar infringiendo o viceversa.</p>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">6. LIMITACIÓN DE RESPONSABILIDAD:</h3>
                <p>ALFA INMOBILIARIA ofrece esta Web Site “tal y como está”, es decir, no garantiza expresa o implícitamente los elementos. En cuanto al funcionamiento del sitio Web, o la información, contenido, software, diseños, archivos, o productos incluidos en el mismo, ALFA INMOBILIARIA queda exonerada de cualesquiera garantías, incluidas, entre otras, la garantía de idoneidad para un fin determinado. ALFA INMOBILIARIA NO SERÁ RESPONSABLE DE LOS DAÑOS O PERJUICIOS DE CUALQUIER ÍNDOLE QUE PUEDAN DERIVARSE DEL USO DE ESTE SITIO WEB, INCLUIDOS, ENTRE OTROS, LOS DAÑOS DIRECTOS E INDIRECTOS.</p>
                <p className="mt-4">Sin perjuicio de lo dispuesto en el párrafo anterior, ALFA INMOBILIARIA no asume responsabilidad alguna que pudiere derivarse de la falta de veracidad, completud, actualización y precisión de los datos o informaciones sobre ofertas, productos o servicios, precios, rutas, distancias, características y cualesquiera otros datos e informaciones relevantes acerca de los productos y servicios ofrecidos a través del Web Site por los proveedores de productos o servicios.</p>
                <p className="mt-4">ALFA INMOBILIARIA no garantiza que el servicio sea compatible con su equipo físico o lógico, ni tampoco que el servicio no tenga errores, virus, gusanos o “caballos de troya” y no se hace responsable de daños causados por estos elementos destructivos. Usted reconoce que ALFA INMOBILIARIA, sus proveedores y agentes no son responsables de (1) daños, ya sean éstos causados por la negligencia de ALFA INMOBILIARIA, sus empleados, contratistas, agentes, proveedores o ya surjan en conexión con el servicio, no siendo ALFA INMOBILIARIA responsable de ninguna pérdida de ganancias, pérdida en general, daños indirectos o colaterales, ni a consecuencia de la interposición de demandas en contra de ALFA INMOBILIARIA por terceros; ni de (2) fallos, discrepancias, omisiones, tardanzas u otros errores en el servicio causados por su ordenador o por el uso del servicio en tal equipo.</p>
                <p className="mt-4">El contenido de otros sitios Web, bienes o anuncios publicitarios que puedan estar vinculados al servicio no se administra o controla por ALFA INMOBILIARIA. Asimismo, ALFA INMOBILIARIA se exonera de cualquier responsabilidad derivada del incumplimiento o cumplimiento defectuoso por los proveedores de productos o servicios, de las obligaciones derivadas de la normativa en vigor y de los términos y condiciones de venta de cada uno de los productos y que se contraten a través del Web Site (a) no garantiza, en forma explícita o implícita, el uso de los enlaces proporcionados en o hacia el servicio, (b) no garantiza la exactitud, la totalidad, la utilidad o la adecuación de cualquier otros sitios Web, servicios, bienes o anuncios publicitarios que puedan estar vinculados al servicio, (c) ni promueve en forma implícita o explícita otros sitios Web, servicios, bienes o anuncios publicitarios que puedan estar vinculados al servicio.</p>
                <div className="mt-6 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                  <p className="font-bold text-slate-800 mb-3">Obligaciones de las oficinas Alfa que anuncian los inmuebles:</p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>Responder frente a los consumidores y en general cualquier tercero interesado en sus anuncios de la veracidad y exactitud del inmueble ofertado, así como de todas sus condiciones y requisitos legales con arreglo a la normativa vigentes y en especial, a la normativa de consumo y la relativa a la Certificación energética.</li>
                    <li>Todos los anuncios de inmuebles deberán ofrecer una información clara de las condiciones del inmueble sin que la información induzca o pueda inducir a confusión, error u engaño.</li>
                    <li>No publicar anuncios inmorales, ilícitos o que propongan situaciones de ilegalidad o atenten contra la dignidad de las personas.</li>
                    <li>No publicar anuncios de inmuebles sobre los que no tenga derechos de explotación legalmente demostrables.</li>
                    <li>Las oficinas franquiciadas de ALFA como empresas con personalidad jurídica independiente asumen directa y personalmente la responsabilidad de publicar inmuebles que no dispongan del correspondiente certificado de eficiencia energética.</li>
                  </ul>
                </div>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">7. RESPONSABILIDAD CIVIL:</h3>
                <p>ALFA INMOBILIARIA, sus directivos y empleados, socios colectivos, filiales, subsidiarias, sucesores y cesionarios, así como sus agentes no serán responsables, directa o indirectamente, en manera alguna, frente a usted o cualquier otra persona por: (1) errores y omisiones del servicio; (2) retrasos, errores o interrupciones en la transmisión o entrega del servicio o (3) pérdidas o daños ocasionados o por cualquier otra razón de incumplimiento.</p>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">8. INFORMACIÓN GENERAL:</h3>
                <p>El presente Aviso Legal, así como cualquier relación entre usted como usuario y ALFA INMOBILIARIA se regirán por la legislación del Reino de España y de la Unión Europea que resulte aplicable. Para cualquier cuestión litigiosa derivada de la existencia o contenido de este Aviso Legal o de las relaciones entre el usuario y ALFA INMOBILIARIA serán competentes los Juzgados y Tribunales que correspondan con arreglo a la normativa procesal vigente. Nos reservamos el derecho a realizar cambios en cualquier momento en nuestro sitio web, así como en este Aviso Legal, dentro del marco legal y en cumplimiento de la normativa cuando ello proceda.</p>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">9. TRANSFERENCIAS INTERNACIONALES:</h3>
                <p>Le informamos que sus datos no se comunicarán a entidades fuera del Espacio Económico Europeo sin su consentimiento expreso, salvo en los casos en que una norma imperativa permita dicha comunicación, en tales casos le informaremos siempre que sea posible de las finalidades de dicha comunicación.</p>
              </section>
            </div>
            
            <div className="p-8 border-t border-slate-100 shrink-0">
              <button 
                onClick={onClose}
                className="w-full bg-slate-900 text-white px-6 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
              >
                Entendido
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const PrivacyPolicyModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-4xl max-h-[80vh] bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="p-8 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
                  <Shield className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">Política de Privacidad</h2>
                  <p className="text-sm text-slate-500 font-medium">Protección de datos y privacidad</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-3 hover:bg-slate-100 rounded-2xl transition-colors"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto text-sm text-slate-600 leading-relaxed space-y-6">
              <p className="font-medium text-slate-800">En cumplimiento del Reglamento (UE) 2016/679 del Parlamento Europeo y del Consejo, de 27 de abril de 2016 y de la normativa vigente en materia de protección de datos, siguiendo los principios de licitud, lealtad y transparencia, ponemos a su disposición la presente Política de Privacidad.</p>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">1. ¿Quién es el Responsable del tratamiento de sus datos?</h3>
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                  <ul className="space-y-2">
                    <li><span className="font-bold text-slate-700">Nombre:</span> Inversiones Peke & Vila, S.L., (en adelante Alfa Inmobiliaria)</li>
                    <li><span className="font-bold text-slate-700">CIF:</span> B21643259</li>
                    <li><span className="font-bold text-slate-700">Domicilio social:</span> Rua Tarragona nº 39, Lc. , 36211 - Vigo (Pontevedra)</li>
                    <li><span className="font-bold text-slate-700">Email:</span> info@alfavigocentro.com</li>
                    <li><span className="font-bold text-slate-700">Teléfono:</span> +34 986 205 985 / +34 696 421 446</li>
                  </ul>
                </div>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">2. ¿Con qué finalidad tratamos sus datos personales?</h3>
                <p>En ALFA INMOBILIARIA, dependiendo de la categoría de interesado de que se trate, tratamos la información que nos facilita con las siguientes finalidades:</p>
                <ul className="mt-4 space-y-3">
                  <li><span className="font-bold text-slate-800">Potenciales clientes:</span> Gestionar la potencial relación comercial y/o profesional, gestionar el envío de información solicitada y/o resolver las consultas planteadas, facilitar ofertas de nuestros servicios y/o productos de su interés.</li>
                  <li><span className="font-bold text-slate-800">Clientes:</span> Gestionar la relación comercial y/o profesional, facilitar ofertas de nuestros servicios y/o productos de su interés.</li>
                  <li><span className="font-bold text-slate-800">Proveedores:</span> Gestionar la relación comercial y/o profesional.</li>
                  <li><span className="font-bold text-slate-800">Candidatos:</span> Gestionar el proceso de selección de personal.</li>
                </ul>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">3. ¿Cuál es la legitimación para el tratamiento de sus datos?</h3>
                <p>La base legal para el tratamiento de sus datos personales, dependiendo de la categoría de interesado de que se trate, puede ser:</p>
                <div className="mt-4 space-y-4">
                  <div>
                    <p className="font-bold text-slate-800 mb-2">Potenciales clientes:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Art. 6.1.b RGPD: aplicación, a petición del interesado, de medidas precontractuales (presupuestos, hojas de encargo, ofertas de servicios…).</li>
                      <li>Art. 6.1.f RGPD: Interés legítimo (enviar información solicitada, responder a las consultas planteadas…).</li>
                      <li>Art. 6.1.a RGPD: consentimiento del propio interesado (facilitar ofertas de nuestros servicios y/o productos).</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 mb-2">Clientes:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Art. 6.1.b RGPD: ejecución de un contrato en el que el interesado es parte.</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 mb-2">Proveedores:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Art. 6.1.b RGPD: ejecución de un contrato en el que el interesado es parte.</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 mb-2">Candidatos:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Art. 6.1.a RGPD: consentimiento del propio interesado.</li>
                    </ul>
                  </div>
                </div>
                <p className="mt-4 italic">Los datos que le solicitamos son adecuados, pertinentes y estrictamente necesarios y en ningún caso está obligado a facilitárnoslos, pero su no comunicación podrá afectar a la finalidad del servicio o la imposibilidad de prestarlo.</p>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">4. ¿Por cuánto tiempo conservaremos sus datos personales?</h3>
                <p>Sus datos, serán conservados el tiempo mínimo necesario para la correcta prestación del servicio ofrecido así como para atender las responsabilidades que se pudieran derivar del mismo y de cualquier otra exigencia legal.</p>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">5. ¿A qué destinatarios se comunicarán sus datos?</h3>
                <p>ALFA INMOBILIARIA, para una correcta prestación de los servicios, podrá comunicar sus datos a:</p>
                <ul className="list-disc pl-5 mt-2 space-y-2">
                  <li>Empresas dedicadas dedicada a la prestación de servicios de intermediación de crédito hipotecario a clientes finales, siempre que hayan prestado su consentimiento expreso a la comunicación de los datos.</li>
                </ul>
                <p className="mt-4">Adicionalmente le informamos que determinados datos, en virtud de la normativa vigente o de la relación contractual que mantenga ALFA INMOBILIARIA, podrán ser comunicados a:</p>
                <ul className="list-disc pl-5 mt-2 space-y-2">
                  <li>Los bancos y entidades financieras para el cobro de los servicios contratados y/o productos comprados.</li>
                  <li>Administraciones públicas con competencia en los sectores de la actividad de ALFA INMOBILIARIA, cuando así lo establezca la normativa vigente.</li>
                </ul>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">6. ¿Se efectúan transferencias internacionales de los datos?</h3>
                <p>Utilizamos Whatsapp como vía de contacto con nuestros clientes, produciéndose por ello, una transferencia internacional de datos, tal y como se regula en su política de privacidad (enlace a política de privacidad de Whatsapp: <a href="https://www.whatsapp.com/legal/updates/privacy-policy-eea/?lang=es" target="_blank" rel="noopener noreferrer" className="text-[#006BB6] hover:underline">https://www.whatsapp.com/legal/updates/privacy-policy-eea/?lang=es</a>). La garantía utilizada para las mismas la constituye el uso de cláusulas contractuales tipo, tal y como se indica en la política de privacidad señalada. El uso del cliente de Whatsapp como vía de contacto, implica la aceptación de la citada política de privacidad.</p>
                <p className="mt-4">Así mismo, si el cliente demandase información relativa a inmuebles fuera del territorio español, podrían cederse datos básicos de contacto para la ejecución del servicio demandado, a otros miembros internacionales de la Red Alfa Inmobiliaria.</p>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">7. ¿Cuáles son sus derechos cuando nos facilita sus datos?</h3>
                <p>Los derechos de protección de datos que podrán ejercer los interesados, cuando procedan, son:</p>
                <ul className="list-disc pl-5 mt-2 space-y-1">
                  <li>Derecho a solicitar el acceso a los datos personales relativos al interesado.</li>
                  <li>Derecho de rectificación o supresión.</li>
                  <li>Derecho de oposición.</li>
                  <li>Derecho a solicitar la limitación de su tratamiento.</li>
                  <li>Derecho a la portabilidad de los datos.</li>
                  <li>Derecho a no ser objeto de decisiones basadas únicamente en el tratamiento automatizado de datos.</li>
                </ul>
                <p className="mt-4">Los titulares de los datos personales obtenidos podrán ejercer sus derechos de protección de datos personales dirigiendo una comunicación por escrito al domicilio social de ALFA INMOBILIARIA o al correo electrónico habilitado a tal efecto, <span className="text-[#006BB6]">info@alfavigocentro.com</span>. Modelos, formularios y más información disponible sobre sus derechos en la página web de la autoridad de control nacional, Agencia Española de Protección de Datos, en adelante, AEPD, <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer" className="text-[#006BB6] hover:underline">www.aepd.es</a></p>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">8. ¿Puedo retirar el consentimiento?</h3>
                <p>Usted tiene la posibilidad y el derecho a retirar el consentimiento para cualquier finalidad específica otorgada en su momento, sin que ello afecte a la licitud del tratamiento basado en el consentimiento previo a su retirada.</p>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">9. ¿Dónde puedo reclamar en caso de que considere que no se tratan mis datos correctamente?</h3>
                <p>Si algún interesado considera que sus datos no son tratados correctamente por ALFA INMOBILIARIA o que las solicitudes de ejercicio de derechos no han sido atendidas de forma satisfactoria, puede interponer una reclamación ante a la autoridad de protección de datos que corresponda, siendo la AEPD la indicada en el territorio nacional, <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer" className="text-[#006BB6] hover:underline">www.aepd.es</a>.</p>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">10. Seguridad y actualización de sus datos personales</h3>
                <p>Con el objetivo de salvaguardar la seguridad de sus datos personales, le informamos que ha adoptado todas las medidas de índole técnica y organizativa necesarias para garantizar la seguridad de los datos personales suministrados. Todo ello para evitar su alteración, pérdida, y/o tratamientos o accesos no autorizados, tal como exige la normativa, si bien la seguridad absoluta no existe.</p>
                <p className="mt-4 italic">Es importante que, para que podamos mantener sus datos personales actualizados, nos informe siempre que se produzca una modificación de los mismos.</p>
              </section>

              <section>
                <h3 className="text-lg font-black text-slate-900 mb-3">11. Confidencialidad</h3>
                <p>ALFA INMOBILIARIA le informa que sus datos serán tratados con el máximo celo y confidencialidad por todo el personal que intervenga en cualquiera de las fases del tratamiento. No cederemos ni comunicaremos a ningún tercero sus datos, excepto en los casos legalmente previstos, o salvo que el interesado nos hubiera autorizado expresamente.</p>
              </section>
            </div>
            
            <div className="p-8 border-t border-slate-100 shrink-0">
              <button 
                onClick={onClose}
                className="w-full bg-slate-900 text-white px-6 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
              >
                Entendido
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
