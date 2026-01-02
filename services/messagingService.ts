
import { Order } from "../types";
import { LKR_FORMAT } from "../constants";

export class MessagingService {
  private static generateReceiptText(order: Order, restaurantName: string): string {
    let text = `*${restaurantName} Receipt*\n`;
    text += `Order: #${order.id}\n`;
    text += `Date: ${new Date(order.timestamp).toLocaleString()}\n`;
    text += `--------------------------\n`;
    
    order.items.forEach(item => {
      text += `${item.quantity}x ${item.name} - ${LKR_FORMAT.format(item.price * item.quantity)}\n`;
    });
    
    text += `--------------------------\n`;
    text += `*TOTAL: ${LKR_FORMAT.format(order.total)}*\n\n`;
    text += `Thank you for dining with us! 🙏`;
    
    return encodeURIComponent(text);
  }

  private static formatPhone(phone: string): string {
    const cleanPhone = phone.replace(/\D/g, '');
    return cleanPhone.startsWith('0') ? '94' + cleanPhone.substring(1) : cleanPhone;
  }

  static sendWhatsApp(phone: string, order: Order, restaurantName: string) {
    if (!phone) return;
    const formattedPhone = this.formatPhone(phone);
    const text = this.generateReceiptText(order, restaurantName);
    const url = `https://wa.me/${formattedPhone}?text=${text}`;
    window.open(url, '_blank');
  }

  static sendSMS(phone: string, order: Order, restaurantName: string) {
    if (!phone) return;
    const cleanPhone = phone.replace(/\D/g, '');
    const text = decodeURIComponent(this.generateReceiptText(order, restaurantName)).replace(/\*/g, '');
    const url = `sms:${cleanPhone}?body=${encodeURIComponent(text)}`;
    window.location.href = url;
  }

  static sendBulkPromo(phones: string[], message: string) {
    if (phones.length === 0) return;
    
    // On many mobile devices (including Sunmi/Android), comma-separated numbers in sms: works
    const cleanPhones = phones.map(p => p.replace(/\D/g, '')).join(',');
    const url = `sms:${cleanPhones}?body=${encodeURIComponent(message)}`;
    window.location.href = url;
  }

  static openWhatsAppPromo(phone: string, message: string) {
    const formattedPhone = this.formatPhone(phone);
    const url = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  }
}
