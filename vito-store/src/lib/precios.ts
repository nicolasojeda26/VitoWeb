// Precio por cantidad (x3, x6, docena), tal como se publica en el grupo de WhatsApp.
// Solo lo tienen los productos que traen esos precios cargados; el resto se cobra siempre al precio normal.

export interface ConPrecios {
    precio?: number;
    price?: number;
    price3?: number;
    price6?: number;
    price9?: number;
    price12?: number;
}

export interface Escalon {
    cantidad: number;   // 3, 6, 9 o 12
    unitario: number;   // precio de cada prenda llevando esa cantidad
    total: number;      // lo que sale el pack, como en la publicación ("3 x $19.500")
}

const base = (p: ConPrecios) => Number(p.precio ?? p.price) || 0;

/** Escalones válidos del producto, de menor a mayor cantidad. Vacío si no tiene precio por mayor. */
export function escalones(p: ConPrecios): Escalon[] {
    const b = base(p);
    const lista: [number, number | undefined][] = [[3, p.price3], [6, p.price6], [9, p.price9], [12, p.price12]];
    return lista
        .map(([cantidad, v]) => ({ cantidad, unitario: Number(v) || 0 }))
        // un precio por mayor tiene que ser más barato que el normal; si no, es un dato mal cargado
        .filter(e => e.unitario > 0 && (!b || e.unitario < b))
        .map(e => ({ ...e, total: Math.round((e.unitario * e.cantidad) / 10) * 10 }));
}

export const tienePrecioMayor = (p: ConPrecios) => escalones(p).length > 0;

/** Escalón que corresponde llevando `cantidad` prendas (o null si todavía no llega a ninguno). */
export function escalonActivo(p: ConPrecios, cantidad: number): Escalon | null {
    const e = escalones(p).filter(x => cantidad >= x.cantidad);
    return e.length ? e[e.length - 1] : null;
}

/** Precio de cada prenda según cuántas prendas con precio por mayor hay en el carrito. */
export function precioUnitario(p: ConPrecios, cantidadMayorista: number): number {
    return escalonActivo(p, cantidadMayorista)?.unitario ?? base(p);
}

/** Cuántas prendas del carrito tienen precio por mayor (se pueden combinar entre ellas). */
export function cantidadMayorista(cart: (ConPrecios & { cantidad: number })[]): number {
    return cart.reduce((n, item) => n + (tienePrecioMayor(item) ? item.cantidad : 0), 0);
}

export const etiquetaCantidad = (n: number) => (n === 12 ? 'Docena' : `${n} x`);
