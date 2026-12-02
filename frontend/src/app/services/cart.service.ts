import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { VirtualProduct } from './api.service';

export interface CartItem {
  productId: string;
  title: string;
  subtitle: string;
  type: string;
  deliveryMode: string;
  duration: string;
  unitPrice: number;
  currency: string;
  quantity: number;
}

const CART_STORAGE_KEY = 'mmr_rise_cart_v1';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private itemsSubject = new BehaviorSubject<CartItem[]>(this.loadFromStorage());
  items$ = this.itemsSubject.asObservable();

  private loadFromStorage(): CartItem[] {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  }

  private saveToStorage(items: CartItem[]): void {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }

  getItems(): CartItem[] {
    return this.itemsSubject.value;
  }

  getTotalCount(): number {
    return this.itemsSubject.value.reduce((sum, item) => sum + item.quantity, 0);
  }

  getSubtotal(): number {
    return this.itemsSubject.value.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  }

  addItem(product: VirtualProduct, quantity = 1): void {
    const qty = Math.max(1, quantity);
    const current = [...this.itemsSubject.value];
    const existing = current.find(i => i.productId === product.id);

    if (existing) {
      existing.quantity = Math.min(20, existing.quantity + qty);
    } else {
      current.push({
        productId: product.id,
        title: product.title,
        subtitle: product.subtitle,
        type: product.type,
        deliveryMode: product.deliveryMode,
        duration: product.duration,
        unitPrice: product.price,
        currency: product.currency,
        quantity: qty
      });
    }

    this.itemsSubject.next(current);
    this.saveToStorage(current);
  }

  updateQuantity(productId: string, quantity: number): void {
    const current = [...this.itemsSubject.value];
    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }
    const target = current.find(i => i.productId === productId);
    if (target) {
      target.quantity = Math.min(20, quantity);
      this.itemsSubject.next(current);
      this.saveToStorage(current);
    }
  }

  removeItem(productId: string): void {
    const updated = this.itemsSubject.value.filter(i => i.productId !== productId);
    this.itemsSubject.next(updated);
    this.saveToStorage(updated);
  }

  clearCart(): void {
    this.itemsSubject.next([]);
    this.saveToStorage([]);
  }
}
