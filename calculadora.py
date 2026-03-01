import tkinter as tk
from tkinter import ttk, messagebox

def calculate_buyer_taxes(price, is_new_construction, is_main_residence, age, is_large_family, has_disability, is_social_housing):
    itp_rate = 0.08
    ajd_rate = 0.015
    iva_rate = 0.10

    if is_new_construction:
        if is_social_housing:
            iva_rate = 0.04
        if is_main_residence:
            if age < 36 or is_large_family or has_disability:
                ajd_rate = 0.01
        
        iva = price * iva_rate
        ajd = price * ajd_rate
        return {
            'type': 'IVA + AJD',
            'iva': iva,
            'ajd': ajd,
            'itp': 0,
            'total': iva + ajd,
            'details': f"IVA ({iva_rate * 100:.1f}%) + AJD ({ajd_rate * 100:.1f}%)"
        }
    else:
        if is_main_residence:
            itp_rate = 0.07
            if age < 36 or is_large_family or has_disability:
                itp_rate = 0.03
        
        itp = price * itp_rate
        return {
            'type': 'ITP',
            'iva': 0,
            'ajd': 0,
            'itp': itp,
            'total': itp,
            'details': f"ITP ({itp_rate * 100:.1f}%)"
        }

def calculate_seller_taxes(purchase_price, sale_price, expenses_purchase, expenses_sale, is_main_residence, age, reinvesting):
    acquisition_value = purchase_price + expenses_purchase
    transmission_value = sale_price - expenses_sale
    profit = transmission_value - acquisition_value

    irpf = 0
    is_exempt_age = age >= 65 and is_main_residence
    is_exempt_reinvestment = is_main_residence and reinvesting

    if profit > 0 and not is_exempt_age and not is_exempt_reinvestment:
        if profit <= 6000:
            irpf = profit * 0.19
        elif profit <= 50000:
            irpf = 6000 * 0.19 + (profit - 6000) * 0.21
        elif profit <= 200000:
            irpf = 6000 * 0.19 + 44000 * 0.21 + (profit - 50000) * 0.23
        elif profit <= 300000:
            irpf = 6000 * 0.19 + 44000 * 0.21 + 150000 * 0.23 + (profit - 200000) * 0.27
        else:
            irpf = 6000 * 0.19 + 44000 * 0.21 + 150000 * 0.23 + 100000 * 0.27 + (profit - 300000) * 0.28

    estimated_plusvalia = 1000

    return {
        'profit': profit,
        'irpf': irpf,
        'plusvalia': estimated_plusvalia,
        'total': irpf + estimated_plusvalia,
        'is_exempt': is_exempt_age or is_exempt_reinvestment
    }

class CalculadoraFiscalApp:
    def __init__(self, root):
        self.root = root
        self.root.title("Calculadora Fiscal Inmobiliaria (Galicia)")
        self.root.geometry("600x700")
        
        # Notebook for tabs
        self.notebook = ttk.Notebook(root)
        self.notebook.pack(fill='both', expand=True, padx=10, pady=10)
        
        # Tabs
        self.tab_buyer = ttk.Frame(self.notebook)
        self.tab_seller = ttk.Frame(self.notebook)
        
        self.notebook.add(self.tab_buyer, text="Comprador")
        self.notebook.add(self.tab_seller, text="Vendedor")
        
        self.setup_buyer_tab()
        self.setup_seller_tab()

    def setup_buyer_tab(self):
        # Variables
        self.b_price = tk.DoubleVar(value=200000)
        self.b_age = tk.IntVar(value=35)
        self.b_new_const = tk.BooleanVar(value=False)
        self.b_main_res = tk.BooleanVar(value=True)
        self.b_large_fam = tk.BooleanVar(value=False)
        self.b_disability = tk.BooleanVar(value=False)
        self.b_social = tk.BooleanVar(value=False)
        
        frame = ttk.LabelFrame(self.tab_buyer, text="Datos de la Compra", padding=10)
        frame.pack(fill="x", padx=10, pady=10)
        
        ttk.Label(frame, text="Precio de Compra (€):").grid(row=0, column=0, sticky="w", pady=5)
        ttk.Entry(frame, textvariable=self.b_price).grid(row=0, column=1, pady=5)
        
        ttk.Label(frame, text="Edad del comprador:").grid(row=1, column=0, sticky="w", pady=5)
        ttk.Entry(frame, textvariable=self.b_age).grid(row=1, column=1, pady=5)
        
        ttk.Checkbutton(frame, text="Vivienda Nueva", variable=self.b_new_const).grid(row=2, column=0, sticky="w")
        ttk.Checkbutton(frame, text="Vivienda Habitual", variable=self.b_main_res).grid(row=3, column=0, sticky="w")
        ttk.Checkbutton(frame, text="Familia Numerosa", variable=self.b_large_fam).grid(row=4, column=0, sticky="w")
        ttk.Checkbutton(frame, text="Discapacidad >33%", variable=self.b_disability).grid(row=5, column=0, sticky="w")
        ttk.Checkbutton(frame, text="VPO (Protección Oficial)", variable=self.b_social).grid(row=6, column=0, sticky="w")
        
        ttk.Button(self.tab_buyer, text="Calcular Gastos Comprador", command=self.calc_buyer).pack(pady=20)
        
        self.b_result_text = tk.Text(self.tab_buyer, height=10, width=60)
        self.b_result_text.pack(padx=10, pady=10)

    def setup_seller_tab(self):
        # Variables
        self.s_purchase_price = tk.DoubleVar(value=150000)
        self.s_sale_price = tk.DoubleVar(value=200000)
        self.s_exp_purchase = tk.DoubleVar(value=15000)
        self.s_exp_sale = tk.DoubleVar(value=6000)
        self.s_age = tk.IntVar(value=40)
        self.s_main_res = tk.BooleanVar(value=True)
        self.s_reinvest = tk.BooleanVar(value=False)
        
        frame = ttk.LabelFrame(self.tab_seller, text="Datos de la Venta", padding=10)
        frame.pack(fill="x", padx=10, pady=10)
        
        ttk.Label(frame, text="Precio de Compra Original (€):").grid(row=0, column=0, sticky="w", pady=2)
        ttk.Entry(frame, textvariable=self.s_purchase_price).grid(row=0, column=1, pady=2)
        
        ttk.Label(frame, text="Gastos de Compra Original (€):").grid(row=1, column=0, sticky="w", pady=2)
        ttk.Entry(frame, textvariable=self.s_exp_purchase).grid(row=1, column=1, pady=2)
        
        ttk.Label(frame, text="Precio de Venta Actual (€):").grid(row=2, column=0, sticky="w", pady=2)
        ttk.Entry(frame, textvariable=self.s_sale_price).grid(row=2, column=1, pady=2)
        
        ttk.Label(frame, text="Gastos de Venta (Inmobiliaria, etc) (€):").grid(row=3, column=0, sticky="w", pady=2)
        ttk.Entry(frame, textvariable=self.s_exp_sale).grid(row=3, column=1, pady=2)
        
        ttk.Label(frame, text="Edad del vendedor:").grid(row=4, column=0, sticky="w", pady=2)
        ttk.Entry(frame, textvariable=self.s_age).grid(row=4, column=1, pady=2)
        
        ttk.Checkbutton(frame, text="Vivienda Habitual", variable=self.s_main_res).grid(row=5, column=0, sticky="w")
        ttk.Checkbutton(frame, text="Reinvierte en Vivienda Habitual", variable=self.s_reinvest).grid(row=6, column=0, sticky="w")
        
        ttk.Button(self.tab_seller, text="Calcular Impuestos Vendedor", command=self.calc_seller).pack(pady=20)
        
        self.s_result_text = tk.Text(self.tab_seller, height=10, width=60)
        self.s_result_text.pack(padx=10, pady=10)

    def calc_buyer(self):
        try:
            price = self.b_price.get()
            res = calculate_buyer_taxes(
                price,
                self.b_new_const.get(),
                self.b_main_res.get(),
                self.b_age.get(),
                self.b_large_fam.get(),
                self.b_disability.get(),
                self.b_social.get()
            )
            
            notaria = price * 0.005 if price > 0 else 0
            registro = price * 0.0025 if price > 0 else 0
            gestoria = 450
            
            total_gastos = res['total'] + notaria + registro + gestoria
            
            self.b_result_text.delete(1.0, tk.END)
            self.b_result_text.insert(tk.END, f"--- RESULTADOS COMPRADOR ---\n")
            self.b_result_text.insert(tk.END, f"Impuestos ({res['details']}): {res['total']:,.2f} €\n")
            self.b_result_text.insert(tk.END, f"Notaría (Aprox): {notaria:,.2f} €\n")
            self.b_result_text.insert(tk.END, f"Registro (Aprox): {registro:,.2f} €\n")
            self.b_result_text.insert(tk.END, f"Gestoría (Aprox): {gestoria:,.2f} €\n")
            self.b_result_text.insert(tk.END, f"---------------------------\n")
            self.b_result_text.insert(tk.END, f"TOTAL GASTOS: {total_gastos:,.2f} €\n")
            self.b_result_text.insert(tk.END, f"COSTE TOTAL (Propiedad + Gastos): {price + total_gastos:,.2f} €\n")
            
        except Exception as e:
            messagebox.showerror("Error", "Por favor, revisa los datos introducidos.")

    def calc_seller(self):
        try:
            res = calculate_seller_taxes(
                self.s_purchase_price.get(),
                self.s_sale_price.get(),
                self.s_exp_purchase.get(),
                self.s_exp_sale.get(),
                self.s_main_res.get(),
                self.s_age.get(),
                self.s_reinvest.get()
            )
            
            self.s_result_text.delete(1.0, tk.END)
            self.s_result_text.insert(tk.END, f"--- RESULTADOS VENDEDOR ---\n")
            self.s_result_text.insert(tk.END, f"Ganancia Patrimonial Bruta: {res['profit']:,.2f} €\n")
            
            if res['is_exempt']:
                self.s_result_text.insert(tk.END, f"IRPF: EXENTO (Por edad o reinversión)\n")
            else:
                self.s_result_text.insert(tk.END, f"IRPF Estimado: {res['irpf']:,.2f} €\n")
                
            self.s_result_text.insert(tk.END, f"Plusvalía Municipal (Estimada): {res['plusvalia']:,.2f} €\n")
            self.s_result_text.insert(tk.END, f"---------------------------\n")
            self.s_result_text.insert(tk.END, f"TOTAL IMPUESTOS: {res['total']:,.2f} €\n")
            
            neto = self.s_sale_price.get() - self.s_exp_sale.get() - res['total']
            self.s_result_text.insert(tk.END, f"NETO A RECIBIR (Aprox): {neto:,.2f} €\n")
            
        except Exception as e:
            messagebox.showerror("Error", "Por favor, revisa los datos introducidos.")

if __name__ == "__main__":
    root = tk.Tk()
    app = CalculadoraFiscalApp(root)
    root.mainloop()
