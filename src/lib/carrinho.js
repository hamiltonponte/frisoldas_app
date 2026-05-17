const KEY = "frisoldas_carrinho";

export function getCarrinho() {
  try {
    const data = localStorage.getItem(KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function addCarrinho(item) {
  const carrinho = getCarrinho();
  const idx = carrinho.findIndex(i => i.codigo === item.codigo && i.titulo === item.titulo);
  if (idx >= 0) {
    carrinho[idx].quantidade = (carrinho[idx].quantidade || 1) + 1;
  } else {
    carrinho.push({ ...item, quantidade: 1 });
  }
  localStorage.setItem(KEY, JSON.stringify(carrinho));
  window.dispatchEvent(new Event("carrinho_updated"));
}

export function removeCarrinho(index) {
  const carrinho = getCarrinho();
  carrinho.splice(index, 1);
  localStorage.setItem(KEY, JSON.stringify(carrinho));
  window.dispatchEvent(new Event("carrinho_updated"));
}

export function clearCarrinho() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("carrinho_updated"));
}

export function getCarrinhoCount() {
  return getCarrinho().reduce((acc, i) => acc + (i.quantidade || 1), 0);
}