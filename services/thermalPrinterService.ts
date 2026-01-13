
import { Order, BusinessSettings } from "../types";

const ESC = 0x1b;
const GS = 0x1d;

export class ThermalPrinterService {
  private serialPort: any = null;
  private bluetoothCharacteristic: any = null;
  private writer: WritableStreamDefaultWriter<Uint8Array> | null = null;
  private connectionType: 'serial' | 'bluetooth' | null = null;

  async connectSerial(): Promise<boolean> {
    try {
      this.serialPort = await (navigator as any).serial.requestPort();
      await this.serialPort.open({ baudRate: 9600 });
      this.writer = this.serialPort.writable.getWriter();
      this.connectionType = 'serial';
      return true;
    } catch (error) {
      console.error("Serial Connection Error:", error);
      return false;
    }
  }

  async connectBluetooth(): Promise<boolean> {
    try {
      // Fix: Cast navigator to any to access the experimental Web Bluetooth API
      const device = await (navigator as any).bluetooth.requestDevice({
        filters: [{ services: ['000018f0-0000-1000-8000-00805f9b34fb'] }, { namePrefix: 'Printer' }, { namePrefix: 'MPT' }],
        optionalServices: ['000018f0-0000-1000-8000-00805f9b34fb']
      });
      const server = await device.gatt?.connect();
      const service = await server?.getPrimaryService('000018f0-0000-1000-8000-00805f9b34fb');
      const characteristics = await service?.getCharacteristics();
      this.bluetoothCharacteristic = characteristics?.[0];
      this.connectionType = 'bluetooth';
      return true;
    } catch (error) {
      console.error("Bluetooth Connection Error:", error);
      return false;
    }
  }

  async disconnect() {
    if (this.writer) {
      this.writer.releaseLock();
      this.writer = null;
    }
    if (this.serialPort) {
      await this.serialPort.close();
      this.serialPort = null;
    }
    this.bluetoothCharacteristic = null;
    this.connectionType = null;
  }

  private async write(data: Uint8Array) {
    if (this.connectionType === 'serial' && this.writer) {
      await this.writer.write(data);
    } else if (this.connectionType === 'bluetooth' && this.bluetoothCharacteristic) {
      // Bluetooth usually requires chunking for stability
      const CHUNK_SIZE = 20;
      for (let i = 0; i < data.length; i += CHUNK_SIZE) {
        const chunk = data.slice(i, i + CHUNK_SIZE);
        await this.bluetoothCharacteristic.writeValue(chunk);
      }
    } else {
      throw new Error("Printer not connected");
    }
  }

  private async writeText(text: string) {
    const encoder = new TextEncoder();
    await this.write(encoder.encode(text + "\n"));
  }

  private async sendCommand(command: number[]) {
    await this.write(new Uint8Array(command));
  }

  async printReceipt(order: Order, settings: BusinessSettings) {
    if (!this.connectionType) return;

    // 1. Initialize
    await this.sendCommand([ESC, 0x40]); 

    // 2. Header
    await this.sendCommand([ESC, 0x61, 1]); // Center
    await this.sendCommand([ESC, 0x45, 1]); // Bold
    await this.writeText(settings.shopName.toUpperCase());
    await this.sendCommand([ESC, 0x45, 0]); 
    await this.writeText(settings.address);
    await this.writeText(`GST: ${settings.gstNumber}`);
    await this.writeText("-".repeat(32));

    // 3. Bill & Customer Info
    await this.sendCommand([ESC, 0x61, 0]); // Left
    await this.writeText(`INV: ${order.invoiceNumber}`);
    if (order.customer) {
      await this.writeText(`CUST: ${order.customer.name}`);
      await this.writeText(`PH: ${order.customer.phone}`);
    }
    await this.writeText(`DATE: ${new Date(order.timestamp).toLocaleDateString()}`);
    await this.writeText("-".repeat(32));

    // 4. Items Table
    await this.writeText("ITEM            QTY      AMT");
    for (const item of order.items) {
      const name = item.name.substring(0, 15).padEnd(16);
      const qty = item.quantity.toString().padStart(3);
      const amt = (item.price * item.quantity).toFixed(0).padStart(8);
      await this.writeText(`${name}${qty}${amt}`);
    }
    await this.writeText("-".repeat(32));

    // 5. Totals
    await this.sendCommand([ESC, 0x61, 2]); // Right
    await this.writeText(`TOTAL: Rs ${order.finalAmount.toFixed(2)}`);

    // 6. Footer
    await this.sendCommand([ESC, 0x61, 1]); 
    await this.writeText("\nThank you for shopping!");
    await this.writeText("Visit Again!\n\n\n\n");

    // 7. Cut/Feed
    await this.sendCommand([GS, 0x56, 66, 0]);
  }

  async printTest() {
    if (!this.connectionType) return;
    await this.sendCommand([ESC, 0x40]);
    await this.writeText("BHARAT POS TEST");
    await this.writeText(`MODE: ${this.connectionType.toUpperCase()}`);
    await this.writeText(new Date().toLocaleString());
    await this.writeText("\n\n\n\n");
    await this.sendCommand([GS, 0x56, 66, 0]);
  }

  getConnectionType() { return this.connectionType; }
}

export const printerService = new ThermalPrinterService();
