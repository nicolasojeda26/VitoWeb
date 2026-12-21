import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { cantidadMayorista, precioUnitario } from '@/lib/precios';

// 1. Definimos cómo es un Producto
export interface Product {
    id: string;
    nombre: string;
    precio: number;
    price3?: number;
    price6?: number;
    price9?: number;
    price12?: number;
    imagenUrl: string;
    categoria: string;
    size?: string;
    color?: string;
    description?: string;
}

// 2. Definimos cómo es un Producto adentro del carrito (tiene cantidad)
export interface CartItem extends Product {
    cantidad: number;
    baseId: string;
    selectedSize?: string;
    selectedColor?: string;
}

// 3. Definimos todo lo que puede hacer nuestro carrito
interface CartState {
    cart: CartItem[];
    addToCart: (product: Product, selectedSize?: string, selectedColor?: string) => void;
    removeFromCart: (productId: string) => void;
    clearCart: () => void;
    updateCartItemQuantity: (id: string, newQuantity: number) => void;
    updateCartItemVariant: (id: string, newSize?: string, newColor?: string) => void;
    getTotal: () => number;
    getTotalItems: () => number;
}

// 4. Creamos el Cerebro mágico con Zustand usando Persist para Guardar Sesión
export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            cart: [], // El carrito arranca vacío

            // Función para agregar productos
            addToCart: (product, selectedSize, selectedColor) => {
                const currentCart = get().cart;
                
                // Generamos un ID único compuesto para separar variaciones de M y L
                let uniqueCartId = product.id;
                if (selectedSize) uniqueCartId += `-${selectedSize}`;
                if (selectedColor) uniqueCartId += `-${selectedColor}`;

                const existingItem = currentCart.find((item) => item.id === uniqueCartId);

                if (existingItem) {
                    // Si ya estaba en el carrito ESA VARIANTE, le sumamos 1 a la cantidad
                    set({
                        cart: currentCart.map((item) =>
                            item.id === uniqueCartId ? { ...item, cantidad: item.cantidad + 1 } : item
                        ),
                    });
                } else {
                    // Si es nuevo, lo agregamos con el nuevo ID compuesto
                    set({ 
                        cart: [...currentCart, { 
                            ...product, 
                            id: uniqueCartId, // Piso el ID para tener un ID único para la variante
                            baseId: product.id, // Guardo el original
                            cantidad: 1,
                            selectedSize,
                            selectedColor
                        }] 
                    });
                }
            },

            updateCartItemQuantity: (id, newQuantity) => {
                if (newQuantity <= 0) {
                    get().removeFromCart(id);
                    return;
                }
                set({
                    cart: get().cart.map((item) =>
                        item.id === id ? { ...item, cantidad: newQuantity } : item
                    ),
                });
            },

            updateCartItemVariant: (id, newSize, newColor) => {
                const currentCart = get().cart;
                const itemIndex = currentCart.findIndex((item) => item.id === id);
                if (itemIndex === -1) return;

                const itemToUpdate = currentCart[itemIndex];
                
                // Generar nuevo ID único con las nuevas variantes
                const originalBaseId = itemToUpdate.baseId || itemToUpdate.id.toString().split('-')[0];
                let newUniqueId = originalBaseId;
                if (newSize) newUniqueId += `-${newSize}`;
                if (newColor) newUniqueId += `-${newColor}`;

                if (newUniqueId === id) {
                    // No cambió nada
                    return;
                }

                // Verificar si YA existe un item en el carrito con esta nueva combinación
                const existingSameVariantIndex = currentCart.findIndex(item => item.id === newUniqueId);

                let updatedCart = [...currentCart];

                if (existingSameVariantIndex !== -1 && existingSameVariantIndex !== itemIndex) {
                    // Si ya existe la otra variante, sumarle la cantidad actual y borrar el viejo
                    updatedCart[existingSameVariantIndex].cantidad += itemToUpdate.cantidad;
                    updatedCart = updatedCart.filter(item => item.id !== id);
                } else {
                    // Si no existe, simplemente actualizamos las propiedades
                    updatedCart[itemIndex] = {
                        ...itemToUpdate,
                        id: newUniqueId,
                        baseId: originalBaseId,
                        selectedSize: newSize,
                        selectedColor: newColor
                    };
                }

                set({ cart: updatedCart });
            },

            // Función para borrar un producto del carrito
            removeFromCart: (productId) => {
                set({ cart: get().cart.filter((item) => item.id !== productId) });
            },

            // Función para vaciar todo el carrito (cuando ya pagaron)
            clearCart: () => set({ cart: [] }),

            // Total del carrito: precio por mayor solo en los productos que lo tienen
            // (los publicados en WhatsApp con precio x3, x6, docena); el resto va a precio normal.
            getTotal: () => {
                const cart = get().cart;
                const cantMayor = cantidadMayorista(cart);
                return cart.reduce((total, item) => total + precioUnitario(item, cantMayor) * item.cantidad, 0);
            },

            // Nueva función para saber el total de prendas llevadas
            getTotalItems: () => {
                return get().cart.reduce((total, item) => total + item.cantidad, 0);
            }
        }),
        {
            name: 'vito-cart-storage-v6', // Bumped version to clear broken schema from old storage
        }
    )
);