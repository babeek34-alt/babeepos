
import { Order, CartItem } from "../types";

// Standard ESC/POS Commands
const ESC = 0x1B;
const GS = 0x1D;
const LF = 0x0A;

const COMMANDS = {
  RESET: new Uint8Array([ESC, 0x40]),
  CENTER: new Uint8Array([ESC, 0x61, 1]),
  LEFT: new Uint8Array([ESC, 0x61, 0]),
  BOLD_ON: new Uint8Array([ESC, 0x45, 1]),
  BOLD_OFF: new Uint8Array([ESC, 0x45, 0]),
  DOUBLE_SIZE_ON: new Uint8Array([GS, 0x21, 0x11]), // Double height & width
  DOUBLE_SIZE_OFF: new Uint8Array([GS, 0x21, 0x00]),
  CUT: new Uint8Array([GS, 0x56, 0]),
};

export class PrinterService {
  private static port: any = null;
  private static writer: any = null;

  static async connect() {
    try {
      if (!("serial" in navigator)) {
        alert("Web Serial API not supported in this browser. Use Chrome or Edge.");
        return false;
      }
      // @ts-ignore
      this.port = await navigator.serial.requestPort();
      await this.port.open({ baudRate: 9600 });
      this.writer = this.port.writable.getWriter();
      console.log("Printer connected");
      return true;
    } catch (err) {
      console.error("Connection failed:", err);
      return false;
    }
  }

  static isConnected() {
    return !!this.writer;
  }

  private static async send(data: Uint8Array | string) {
    if (!this.writer) return;
    const encoder = new TextEncoder();
    const bytes = typeof data === "string" ? encoder.encode(data) : data;
    await this.writer.write(bytes);
  }

  static async printReceipt(order: Order, restaurantName: string, staffName: string) {
    if (!this.writer) {
      alert("Printer not connected. Please connect in Admin Panel.");
      return;
    }

    const LKR = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' });

    await this.send(COMMANDS.RESET);
    
    // Header
    await this.send(COMMANDS.CENTER);
    await this.send(COMMANDS.DOUBLE_SIZE_ON);
    await this.send(COMMANDS.BOLD_ON);
    await this.send(`${restaurantName}\n`);
    await this.send(COMMANDS.DOUBLE_SIZE_OFF);
    await this.send(COMMANDS.BOLD_OFF);
    await this.send("Sri Lankan Authentic Cuisine\n");
    await this.send("--------------------------------\n");

    // Info
    await this.send(COMMANDS.LEFT);
    await this.send(`Order: #${order.id}\n`);
    await this.send(`Date: ${new Date(order.timestamp).toLocaleString()}\n`);
    await this.send(`Staff: ${staffName}\n`);
    await this.send("--------------------------------\n");

    // Items Header
    await this.send("Item             Qty      Price\n");
    await this.send("--------------------------------\n");

    // Items
    for (const item of order.items) {
      const name = item.name.padEnd(16).substring(0, 16);
      const qty = item.quantity.toString().padStart(3);
      const price = LKR.format(item.price * item.quantity).padStart(11);
      await this.send(`${name} ${qty} ${price}\n`);
    }

    await this.send("--------------------------------\n");
    
    // Totals
    const subtotal = order.total / 1.08;
    const tax = order.total - subtotal;
    
    await this.send(`Subtotal: ${LKR.format(subtotal).padStart(22)}\n`);
    await this.send(`Tax (8%): ${LKR.format(tax).padStart(22)}\n`);
    await this.send(COMMANDS.BOLD_ON);
    await this.send(`TOTAL:    ${LKR.format(order.total).padStart(22)}\n`);
    await this.send(COMMANDS.BOLD_OFF);
    
    await this.send("--------------------------------\n");
    await this.send(COMMANDS.CENTER);
    await this.send("Thank you! Please visit again.\n");
    await this.send("Powered by Arul POS\n\n\n\n\n");
    await this.send(COMMANDS.CUT);
  }

  static async testPrint() {
    if (!this.writer) return;
    await this.send(COMMANDS.RESET);
    await this.send(COMMANDS.CENTER);
    await this.send("PRINTER TEST SUCCESSFUL\n");
    await this.send("Arul Restaurant POS\n\n\n");
    await this.send(COMMANDS.CUT);
  }
}
