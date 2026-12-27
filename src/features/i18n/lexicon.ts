import { supplyLabels } from './supplyCopy.ts';
import type { Code } from './international';
export type Target = Exclude<Code, 'en'>;
const terms =
  'Wholesale|Bulk Order|Football Jersey|Home Jersey|Away Jersey|Third Jersey|Goalkeeper Jersey|Player Version|Fan Version|Retro Jersey|Training Kit|National Team|Club Team|Custom Names and Numbers|Mixed Sizes|Home|Products|Search|Sort by|Next|Previous|Filters|No results|Contact|About|Menu|Close|Load more|Page not found|Size|Quantity|Apply|Clear|Price|Newest|All products|Product details|Related products|Privacy Policy|Supply & Quality|Custom'.split(
    '|',
  );
const rows: Record<Target, string> = {
  es: 'Venta al por mayor|Pedido al por mayor|Camiseta de fútbol|Camiseta local|Camiseta visitante|Tercera camiseta|Camiseta de portero|Versión jugador|Versión aficionado|Camiseta retro|Conjunto de entrenamiento|Selección nacional|Equipo de club|Nombres y números personalizados|Tallas variadas|Inicio|Productos|Buscar|Ordenar por|Siguiente|Anterior|Filtros|Sin resultados|Contacto|Sobre nosotros|Menú|Cerrar|Ver más|Página no encontrada|Talla|Cantidad|Aplicar|Borrar|Precio|Más recientes|Todos los productos|Detalles del producto|Productos relacionados|Política de privacidad|Suministro y calidad|Personalización',
  pt: 'Atacado|Pedido em quantidade|Camisa de futebol|Camisa titular|Camisa reserva|Terceira camisa|Camisa de goleiro|Versão jogador|Versão torcedor|Camisa retrô|Conjunto de treino|Seleção nacional|Time de clube|Nomes e números personalizados|Tamanhos variados|Início|Produtos|Buscar|Ordenar por|Próximo|Anterior|Filtros|Nenhum resultado|Contato|Sobre nós|Menu|Fechar|Carregar mais|Página não encontrada|Tamanho|Quantidade|Aplicar|Limpar|Preço|Mais recentes|Todos os produtos|Detalhes do produto|Produtos relacionados|Política de privacidade|Fornecimento e qualidade|Personalização',
  fr: 'Vente en gros|Commande groupée|Maillot de football|Maillot domicile|Maillot extérieur|Troisième maillot|Maillot de gardien|Version joueur|Version supporter|Maillot rétro|Tenue d’entraînement|Équipe nationale|Équipe de club|Noms et numéros personnalisés|Tailles assorties|Accueil|Produits|Rechercher|Trier par|Suivant|Précédent|Filtres|Aucun résultat|Contact|À propos|Menu|Fermer|Voir plus|Page introuvable|Taille|Quantité|Appliquer|Effacer|Prix|Plus récents|Tous les produits|Détails du produit|Produits associés|Politique de confidentialité|Approvisionnement et qualité|Personnalisation',
  ar: 'البيع بالجملة|طلب بالجملة|قميص كرة قدم|القميص الأساسي|القميص الاحتياطي|القميص الثالث|قميص حارس المرمى|نسخة اللاعبين|نسخة المشجعين|قميص كلاسيكي|طقم التدريب|المنتخب الوطني|فريق النادي|أسماء وأرقام مخصصة|مقاسات متنوعة|الرئيسية|المنتجات|بحث|ترتيب حسب|التالي|السابق|عوامل التصفية|لا توجد نتائج|اتصل بنا|من نحن|القائمة|إغلاق|عرض المزيد|الصفحة غير موجودة|المقاس|الكمية|تطبيق|مسح|السعر|الأحدث|جميع المنتجات|تفاصيل المنتج|منتجات ذات صلة|سياسة الخصوصية|التوريد والجودة|التخصيص',
  de: 'Großhandel|Großbestellung|Fußballtrikot|Heimtrikot|Auswärtstrikot|Drittes Trikot|Torwarttrikot|Spielerversion|Fanversion|Retrotrikot|Trainingsset|Nationalmannschaft|Vereinsmannschaft|Individuelle Namen und Nummern|Gemischte Größen|Startseite|Produkte|Suchen|Sortieren nach|Weiter|Zurück|Filter|Keine Ergebnisse|Kontakt|Über uns|Menü|Schließen|Mehr laden|Seite nicht gefunden|Größe|Menge|Anwenden|Zurücksetzen|Preis|Neueste|Alle Produkte|Produktdetails|Ähnliche Produkte|Datenschutzerklärung|Lieferung und Qualität|Personalisierung',
  it: 'Ingrosso|Ordine all’ingrosso|Maglia da calcio|Maglia da casa|Maglia da trasferta|Terza maglia|Maglia da portiere|Versione giocatore|Versione tifoso|Maglia rétro|Completo da allenamento|Nazionale|Squadra di club|Nomi e numeri personalizzati|Taglie assortite|Home|Prodotti|Cerca|Ordina per|Avanti|Indietro|Filtri|Nessun risultato|Contatti|Chi siamo|Menu|Chiudi|Mostra altro|Pagina non trovata|Taglia|Quantità|Applica|Cancella|Prezzo|Più recenti|Tutti i prodotti|Dettagli prodotto|Prodotti correlati|Informativa sulla privacy|Fornitura e qualità|Personalizzazione',
  nl: 'Groothandel|Grote bestelling|Voetbalshirt|Thuisshirt|Uitshirt|Derde shirt|Keepersshirt|Spelersversie|Fanversie|Retroshirt|Trainingsset|Nationaal team|Clubteam|Eigen namen en nummers|Gemengde maten|Home|Producten|Zoeken|Sorteren op|Volgende|Vorige|Filters|Geen resultaten|Contact|Over ons|Menu|Sluiten|Meer laden|Pagina niet gevonden|Maat|Aantal|Toepassen|Wissen|Prijs|Nieuwste|Alle producten|Productdetails|Gerelateerde producten|Privacybeleid|Levering en kwaliteit|Personalisatie',
  pl: 'Hurt|Zamówienie hurtowe|Koszulka piłkarska|Koszulka domowa|Koszulka wyjazdowa|Trzecia koszulka|Koszulka bramkarska|Wersja piłkarska|Wersja kibicowska|Koszulka retro|Strój treningowy|Reprezentacja|Drużyna klubowa|Własne nazwiska i numery|Różne rozmiary|Strona główna|Produkty|Szukaj|Sortuj według|Dalej|Wstecz|Filtry|Brak wyników|Kontakt|O nas|Menu|Zamknij|Pokaż więcej|Nie znaleziono strony|Rozmiar|Liczba sztuk|Zastosuj|Wyczyść|Cena|Najnowsze|Wszystkie produkty|Szczegóły produktu|Podobne produkty|Polityka prywatności|Dostawy i jakość|Personalizacja',
};
const actions = [
  'Get a quote on WhatsApp',
  'Contact us via WhatsApp',
  'Request a Quote',
  'Wholesale Inquiry',
  'Discuss Your Order',
  'Instantly WhatsApp',
  'Adding Businesses WhatsApp to Get T-Shirt Directory',
  'Email for a quote',
  'Main navigation',
  'Mobile navigation',
  'Quick Links',
  'Contact Information',
  'Privacy Preferences',
  'Footer products',
  'Footer quick links',
  'Search jerseys',
  'Search products',
  'Previous image',
  'Next image',
  'View details',
  'Volume pricing',
  'Order quantity',
  'Unit price',
  'Customization',
  'Shipping &amp; Delivery',
];
const ui: Record<Target, string> = {
  es: 'Solicita una cotización por WhatsApp|Contáctanos por WhatsApp|Solicita una cotización|Consulta mayorista|Hablemos de tu pedido|Escríbenos por WhatsApp|Solicita el catálogo por WhatsApp|Solicita una cotización por correo|Navegación principal|Navegación móvil|Enlaces rápidos|Información de contacto|Preferencias de privacidad|Productos del pie de página|Enlaces del pie de página|Buscar camisetas|Buscar productos|Imagen anterior|Imagen siguiente|Ver detalles|Precios por volumen|Cantidad del pedido|Precio unitario|Personalización|Envío y entrega',
  pt: 'Peça um orçamento pelo WhatsApp|Fale conosco pelo WhatsApp|Peça um orçamento|Consulta de atacado|Vamos falar sobre seu pedido|Chame no WhatsApp|Solicite o catálogo pelo WhatsApp|Peça um orçamento por e-mail|Navegação principal|Navegação móvel|Links rápidos|Informações de contato|Preferências de privacidade|Produtos no rodapé|Links do rodapé|Buscar camisas|Buscar produtos|Imagem anterior|Próxima imagem|Ver detalhes|Preços por volume|Quantidade do pedido|Preço unitário|Personalização|Envio e entrega',
  fr: 'Demandez un devis sur WhatsApp|Contactez-nous sur WhatsApp|Demander un devis|Demande de renseignements pour un achat en gros|Parlons de votre commande|Écrivez-nous sur WhatsApp|Demandez le catalogue sur WhatsApp|Demander un devis par e-mail|Navigation principale|Navigation mobile|Liens rapides|Coordonnées|Préférences de confidentialité|Produits en pied de page|Liens en pied de page|Rechercher des maillots|Rechercher des produits|Image précédente|Image suivante|Voir les détails|Tarifs dégressifs|Quantité commandée|Prix unitaire|Personnalisation|Expédition et livraison',
  ar: 'اطلب عرض سعر عبر WhatsApp|تواصل معنا عبر WhatsApp|اطلب عرض سعر|استفسار عن الشراء بالجملة|لنتحدث عن طلبك|راسلنا عبر WhatsApp|اطلب الكتالوج عبر WhatsApp|اطلب عرض سعر بالبريد الإلكتروني|التنقل الرئيسي|التنقل على الهاتف|روابط سريعة|معلومات الاتصال|تفضيلات الخصوصية|منتجات التذييل|روابط التذييل|البحث عن قمصان|البحث عن منتجات|الصورة السابقة|الصورة التالية|عرض التفاصيل|الأسعار حسب الكمية|كمية الطلب|سعر الوحدة|التخصيص|الشحن والتوصيل',
  de: 'Angebot per WhatsApp anfordern|Kontaktieren Sie uns per WhatsApp|Angebot anfordern|Großhandelsanfrage|Besprechen Sie Ihre Bestellung mit uns|Jetzt per WhatsApp schreiben|Katalog per WhatsApp anfordern|Angebot per E-Mail anfordern|Hauptnavigation|Mobile Navigation|Schnellzugriff|Kontaktdaten|Datenschutzeinstellungen|Produkte in der Fußzeile|Links in der Fußzeile|Trikots suchen|Produkte suchen|Vorheriges Bild|Nächstes Bild|Details ansehen|Staffelpreise|Bestellmenge|Stückpreis|Personalisierung|Versand und Lieferung',
  it: 'Richiedi un preventivo via WhatsApp|Contattaci su WhatsApp|Richiedi un preventivo|Richiesta di acquisto all’ingrosso|Parliamo del tuo ordine|Scrivici su WhatsApp|Richiedi il catalogo via WhatsApp|Richiedi un preventivo via e-mail|Navigazione principale|Navigazione mobile|Link rapidi|Contatti|Preferenze sulla privacy|Prodotti a piè di pagina|Link a piè di pagina|Cerca maglie|Cerca prodotti|Immagine precedente|Immagine successiva|Vedi dettagli|Prezzi per quantità|Quantità ordinata|Prezzo unitario|Personalizzazione|Spedizione e consegna',
  nl: 'Vraag een offerte aan via WhatsApp|Neem contact op via WhatsApp|Offerte aanvragen|Groothandelsaanvraag|Bespreek je bestelling|Stuur ons een WhatsApp-bericht|Vraag de catalogus aan via WhatsApp|Offerte per e-mail aanvragen|Hoofdnavigatie|Mobiele navigatie|Snelkoppelingen|Contactgegevens|Privacyvoorkeuren|Producten in de voettekst|Links in de voettekst|Zoek shirts|Zoek producten|Vorige afbeelding|Volgende afbeelding|Details bekijken|Staffelprijzen|Bestelhoeveelheid|Prijs per stuk|Personalisatie|Verzending en levering',
  pl: 'Poproś o wycenę przez WhatsApp|Skontaktuj się z nami przez WhatsApp|Poproś o wycenę|Zapytanie hurtowe|Omów zamówienie|Napisz na WhatsApp|Poproś o katalog koszulek przez WhatsApp|Poproś o wycenę e-mailem|Nawigacja główna|Nawigacja mobilna|Przydatne linki|Dane kontaktowe|Ustawienia prywatności|Produkty w stopce|Linki w stopce|Szukaj koszulek|Szukaj produktów|Poprzednie zdjęcie|Następne zdjęcie|Zobacz szczegóły|Ceny zależne od liczby sztuk|Wielkość zamówienia|Cena jednostkowa|Personalizacja|Wysyłka i dostawa',
};
const footer: Record<Target, string> = {
  es: 'Descubre nuestra selección de camisetas de fútbol de distintos equipos y estilos clásicos. Ofrecemos atención personalizada y venta al por mayor. Contáctanos para conocer los detalles y las ofertas.',
  pt: 'Confira nossa seleção de camisas de futebol de vários times e modelos clássicos. Oferecemos atendimento individual e vendas no atacado. Fale conosco para saber mais sobre os produtos e as ofertas.',
  fr: 'Découvrez notre sélection de maillots de football de différentes équipes et nos modèles classiques. Profitez de conseils personnalisés et commandez en gros. Contactez-nous pour en savoir plus sur nos produits et nos offres.',
  ar: 'اكتشف تشكيلة مختارة من قمصان كرة القدم لفرق مختلفة بتصاميم كلاسيكية. نقدّم استشارات فردية ونتيح الشراء بالجملة. تواصل معنا لمعرفة تفاصيل المنتجات والعروض.',
  de: 'Entdecken Sie ausgewählte Fußballtrikots verschiedener Mannschaften und klassische Designs. Wir bieten persönliche Beratung und Großbestellungen an. Kontaktieren Sie uns für Produktdetails und Angebote.',
  it: 'Scopri la nostra selezione di maglie da calcio di diverse squadre e i modelli classici. Offriamo consulenza personalizzata e vendita all’ingrosso. Contattaci per dettagli sui prodotti e sulle offerte.',
  nl: 'Ontdek onze selectie voetbalshirts van verschillende teams en klassieke modellen. We bieden persoonlijk advies en de mogelijkheid om in bulk te bestellen. Neem contact op voor productinformatie en aanbiedingen.',
  pl: 'Poznaj naszą ofertę koszulek piłkarskich różnych drużyn i klasycznych modeli. Doradzamy przy wyborze i przyjmujemy zamówienia hurtowe. Skontaktuj się z nami, aby poznać szczegóły produktów i ofertę.',
};

const shortFooter: Record<Target, string> = {
  es: 'Camisetas de fútbol para particulares, equipos y tiendas. Pide una cotización por una camiseta o un pedido al por mayor.',
  pt: 'Camisas de futebol para torcedores, times e lojistas. Peça um orçamento para uma camisa ou para compras no atacado.',
  fr: 'Maillots de football pour particuliers, équipes et revendeurs. Demandez un devis pour un maillot ou une commande en gros.',
  de: 'Fußballtrikots für Fans, Teams und Händler. Fragen Sie nach einem Angebot für ein einzelnes Trikot oder eine Großbestellung.',
  it: 'Maglie da calcio per privati, squadre e rivenditori. Chiedi un preventivo per una maglia o per un ordine all’ingrosso.',
  nl: 'Voetbalshirts voor particulieren, teams en winkels. Vraag een offerte aan voor één shirt of een grote bestelling.',
  pl: 'Koszulki piłkarskie dla kibiców, drużyn i sklepów. Poproś o wycenę jednej koszulki lub zamówienia hurtowego.',
  ar: 'قمصان كرة قدم للأفراد والفرق والمتاجر. اطلب عرض سعر لقميص واحد أو لطلب بالجملة.',
};
const shop: Record<Target, string> = {
  es: 'Volver a la tienda',
  pt: 'Voltar à loja',
  fr: 'Retour à la boutique',
  ar: 'العودة إلى المتجر',
  de: 'Zurück zum Shop',
  it: 'Torna al negozio',
  nl: 'Terug naar de winkel',
  pl: 'Wróć do sklepu',
};

// Reuse the contact link and its complete, fixed order brief as one unit.
const orderBrief: Record<Target, string> = {
  es: 'e indica la cantidad, el desglose por tallas, los requisitos de impresión y el destino de entrega.',
  pt: 'e informe a quantidade, a distribuição por tamanho, os requisitos de impressão e o destino da entrega.',
  fr: 'en précisant la quantité, la répartition par taille, les besoins en impression et le lieu de livraison.',
  ar: 'مع ذكر الكمية وتوزيع المقاسات ومتطلبات الطباعة ووجهة التسليم.',
  de: 'und nennen Sie uns die Bestellmenge, die Größenverteilung, die Druckwünsche und den Lieferort.',
  it: 'indicando la quantità, la ripartizione delle taglie, le esigenze di stampa e la destinazione della consegna.',
  nl: 'en vermeld de hoeveelheid, de maatverdeling, de gewenste bedrukking en de bestemming.',
  pl: 'i podaj liczbę sztuk, podział na rozmiary, wymagania dotyczące nadruku oraz miejsce dostawy.',
};
const shorts: Record<Target, string> = {
  es: 'Pantalones cortos', pt: 'Shorts de futebol', fr: 'Short de football',
  ar: 'سراويل قصيرة', de: 'Fußballshorts', it: 'Pantaloncini', nl: 'Voetbalbroeken',
  pl: 'Spodenki piłkarskie',
};

// Buyer-to-supplier message, distinct from a storefront call to action.
const buyerQuote: Record<Target, string> = {
  es: 'Por favor, envíanos una cotización al por mayor para este artículo.',
  pt: 'Por favor, envie um orçamento de atacado para este produto.',
  fr: 'Merci de nous envoyer un devis pour cet article en gros.',
  de: 'Bitte senden Sie uns ein Großhandelsangebot für diesen Artikel.',
  nl: 'Stuur ons een groothandelsofferte voor dit artikel.',
  pl: 'Proszę o wycenę hurtową tego produktu.',
  it: 'Inviaci un preventivo per l’acquisto all’ingrosso di questo articolo.',
  ar: 'يرجى إرسال عرض سعر بالجملة لهذا المنتج.',
};

const shoppingLabels: Record<Target, string[]> = {
  es: ['Desde', 'Minorista', 'Años de experiencia en fabricación', 'Producción anual', 'Pedidos entregados', 'Tasa de entregas puntuales'],
  pt: ['A partir de', 'Varejo', 'Anos de experiência em fabricação', 'Produção anual', 'Pedidos entregues', 'Taxa de entregas no prazo'],
  fr: ['Dès', 'Au détail', 'Années d’expérience en confection', 'Production annuelle', 'Commandes livrées', 'Taux de livraison à temps'],
  it: ['Da', 'Al dettaglio', 'Anni di esperienza nella produzione', 'Produzione annua', 'Ordini consegnati', 'Percentuale di consegne puntuali'],
  de: ['Ab', 'Einzelhandel', 'Jahre Erfahrung in der Herstellung', 'Jahresproduktion', 'Ausgelieferte Bestellungen', 'Anteil pünktlicher Lieferungen'],
  nl: ['Vanaf', 'Particulier', 'Jaar productie-ervaring', 'Jaarproductie', 'Geleverde bestellingen', 'Percentage tijdige leveringen'],
  pl: ['Od', 'Detal', 'Lata doświadczenia w produkcji', 'Roczna produkcja', 'Dostarczone zamówienia', 'Odsetek terminowych dostaw'],
  ar: ['ابتداءً من', 'التجزئة', 'سنوات الخبرة في التصنيع', 'الإنتاج السنوي', 'الطلبات المسلّمة', 'نسبة التسليم في الموعد'],
};

const teamNavigation: Record<Target, readonly [string, string, string, string]> = {
  es: ["Selección de España", "Selección de Portugal", "Selección de Italia", "Selección de Japón"],
  pt: ["Seleção da Espanha", "Seleção de Portugal", "Seleção da Itália", "Seleção do Japão"],
  fr: ["Équipe nationale d'Espagne", "Équipe nationale du Portugal", "Équipe nationale d'Italie", "Équipe nationale du Japon"],
  it: ["Nazionale spagnola", "Nazionale portoghese", "Nazionale italiana", "Nazionale giapponese"],
  de: ["Spanische Nationalmannschaft", "Portugiesische Nationalmannschaft", "Italienische Nationalmannschaft", "Japanische Nationalmannschaft"],
  nl: ["Spaans nationaal elftal", "Portugees nationaal elftal", "Italiaans nationaal elftal", "Japans nationaal elftal"],
  pl: ["Reprezentacja Hiszpanii", "Reprezentacja Portugalii", "Reprezentacja Włoch", "Reprezentacja Japonii"],
  ar: ['منتخب إسبانيا', 'منتخب البرتغال', 'منتخب إيطاليا', 'منتخب اليابان'],
};

export function dictionary(code: Target): Record<string, string> {
  const row = rows[code].split('|');
  const values = ui[code].split('|');
  return Object.fromEntries([
    ...['Spain', 'Portugal', 'Italy', 'Japan'].map((country, i) => [country + ' National Team', teamNavigation[code][i]]),
    ...['From', 'Retail', 'Years of Manufacturing Experience', 'Annual Production', 'Orders Delivered', 'On-Time Delivery Rate']
      .map((key, index) => [key, shoppingLabels[code][index]]),
    [
      'Selected football shirts, bringing together different teams and classic styles. Support personal consultation and bulk purchases, welcome to contact us for product details and offers.',
      footer[code],
    ],
    ['Football jerseys for individuals, teams and retailers. Contact us for a quote on one shirt or a bulk order.', shortFooter[code]],
    ...supplyLabels(code),
    ['Breathable polyester fabric', {
      es: 'Tejido de poliéster transpirable', pt: 'Tecido de poliéster respirável',
      fr: 'Tissu respirant en polyester', de: 'Atmungsaktives Polyestergewebe',
      it: 'Tessuto traspirante in poliestere', nl: 'Ademend polyester',
      pl: 'Oddychająca tkanina poliestrowa', ar: 'قماش بوليستر يسمح بمرور الهواء',
    }[code]],
    ...actions.map((k, i) => [k, values[i]]),
    ['Request a quote', values[2]],
    ['Please send a wholesale quote for this item.', buyerQuote[code]],
    ['&larr; Back to shop', '&larr; ' + shop[code]],
    ['Supply &amp; Quality', row[terms.indexOf('Supply & Quality')]],
    ...terms.map((term, i) => [term, row[i]]),
    ['Soccer Jersey', row[2]],
    ['Shorts', shorts[code]],
    [
      'Contact us via WhatsApp⟪inline⟫with your quantity, size breakdown, print requirements and delivery destination.',
      values[actions.indexOf('Contact us via WhatsApp')] + '⟪inline⟫' + orderBrief[code],
    ],
  ]);
}
// Localize only the existing storefront Offer template. Preserve the exact tier.
export function offerText(code: Code, source: string) {
  const range = /^Unit price for orders of ([0-9]+(?:–[0-9]+|\+)?) pieces\. Wholesale pricing is based on total order quantity\.$/.exec(source)?.[1];
  if (!range || code === 'en') return source;
  return {
    es: 'Precio unitario para pedidos de ' + range + ' unidades. El precio mayorista depende de la cantidad total del pedido.',
    pt: 'Preço unitário para pedidos de ' + range + ' peças. O preço de atacado depende da quantidade total do pedido.',
    fr: 'Prix unitaire pour les commandes de ' + range + ' pièces. Le tarif de gros dépend de la quantité totale commandée.',
    ar: 'سعر القطعة للطلبات من ' + range + ' قطعة. يعتمد سعر الجملة على إجمالي كمية الطلب.',
    de: 'Stückpreis bei einer Bestellmenge von ' + range + ' Stück. Der Großhandelspreis richtet sich nach der gesamten Bestellmenge.',
    it: 'Prezzo unitario per ordini di ' + range + ' pezzi. Il prezzo all’ingrosso dipende dalla quantità totale ordinata.',
    nl: 'Stukprijs voor bestellingen van ' + range + ' stuks. De groothandelsprijs hangt af van de totale bestelhoeveelheid.',
    pl: 'Cena jednostkowa przy zamówieniu ' + range + ' szt. Cena hurtowa zależy od łącznej liczby sztuk.',
  }[code];
}
export const signature: Record<Target, RegExp> = {
  es: /\b(de|para|camiseta|fútbol|con|el|los|pedido|equipo)\b/i,
  pt: /\b(do|para|camisa|futebol|com|em|pedido|time)\b/i,
  fr: /\b(du|pour|maillot|avec|les|des|équipe|commande)\b/i,
  ar: /[\u0621-\u064a]/,
  de: /\b(der|für|mit|das|und|die|von|bestellung)\b|trikot/i,
  it: /\b(di|per|maglia|calcio|con|il|della|ordine)\b/i,
  nl: /\b(voor|van|met|de|het|bestelling)\b|voetbalshirt/i,
  pl: /\b(dla|przez|na|do|oraz|od|się|sztuk)\b|koszulk|[łżęąś]/i,
};
