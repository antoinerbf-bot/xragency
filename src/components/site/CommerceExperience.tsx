import { useState } from "react";
import { Check, LockKeyhole, ShoppingBag, ArrowUpRight } from "lucide-react";
import { CHECKOUT_PRODUCTS, type CheckoutProductId, type CheckoutProduct } from "@/lib/checkout-catalog";
import { getCommitmentLabel, getPeriodShortLabel } from "@/lib/catalog";
import { useLang, type L } from "@/lib/i18n";
import { useCart } from "@/hooks/useCart";
import { XR_PHOTOS } from "@/lib/photography";

const l = (fr: string, en: string, vi: string, ar: string, ru: string): L => ({ fr, en, vi, ar, ru });
type Offer = { sku: CheckoutProductId; title: L; detail: L };
type Group = { id: string; title: L; description: L; image: string; offers: Offer[] };
const groups: Group[] = [
  { id: "websites", title: l("Votre site internet","Your website","Website của bạn","موقعك الإلكتروني","Ваш сайт"),
    description: l("Un site sur mesure, pensé pour vos futurs clients.","A bespoke digital storefront built around your customers.","Website phù hợp với khách hàng của bạn.","موقع مخصص لعملائك.","Сайт, созданный для ваших клиентов."), image: XR_PHOTOS.websites,
    offers: [
      {sku:"website_showcase",title:l("Vitrine Pro","Showcase Pro","Website giới thiệu Pro","موقع تعريفي احترافي","Сайт-визитка Pro"),detail:l("Jusqu’à 3 pages, mobile et SEO de base.","Up to 3 pages, mobile and core SEO.","Tối đa 3 trang, di động và SEO.","حتى 3 صفحات، متجاوب وSEO أساسي.","До 3 страниц, адаптив и базовое SEO.")},
      {sku:"website_business",title:l("Business","Business","Doanh nghiệp","الأعمال","Бизнес"),detail:l("Jusqu’à 5 pages, conversion et analytics.","Up to 5 pages, conversion and analytics.","Tối đa 5 trang, chuyển đổi và phân tích.","حتى 5 صفحات وتحليلات وتحويلات.","До 5 страниц, конверсия и аналитика.")},
      {sku:"ecommerce_base",title:l("E-commerce","E-commerce","Thương mại điện tử","التجارة الإلكترونية","Интернет-магазин"),detail:l("Catalogue, réservation ou tunnel d'achat.","Catalogue, booking or purchase flow.","Danh mục, đặt chỗ hoặc mua hàng.","كتالوج أو حجز أو مسار شراء.","Каталог, бронирование или покупки.")}
    ] },
  { id: "social", title:l("Vos réseaux sociaux","Your social media","Mạng xã hội của bạn","شبكاتك الاجتماعية","Ваши соцсети"),
    description:l("Une présence régulière, des contenus à votre image.","Consistent content that reflects your brand.","Nội dung đều đặn, đúng bản sắc thương hiệu.","محتوى منتظم يعكس علامتك.","Регулярный контент в стиле вашего бренда."),image:XR_PHOTOS.social,
    offers:[
      {sku:"social_essential",title:l("Essentielle","Essential","Cơ bản","الأساسية","Базовый"),detail:l("Une présence professionnelle.","A professional presence.","Hiện diện chuyên nghiệp.","حضور احترافي.","Профессиональное присутствие.")},
      {sku:"social_growth",title:l("Croissance","Growth","Tăng trưởng","النمو","Рост"),detail:l("Développez votre stratégie de contenu.","Build your content strategy.","Phát triển chiến lược nội dung.","طوّر استراتيجية المحتوى.","Развивайте контент-стратегию.")},
      {sku:"social_domination",title:l("Domination","Domination","Dẫn đầu","الريادة","Лидерство"),detail:l("Une stratégie sociale plus complète.","A more comprehensive social strategy.","Chiến lược mạng xã hội toàn diện.","استراتيجية اجتماعية أشمل.","Расширенная стратегия соцсетей.")}
    ] },
  { id:"branding", title:l("Votre identité visuelle","Your brand identity","Nhận diện thương hiệu","هويتك البصرية","Ваш фирменный стиль"),
    description:l("Une marque reconnaissable, cohérente et mémorable.","A recognizable, consistent and memorable brand.","Thương hiệu dễ nhận biết và đáng nhớ.","علامة مميزة ومتسقة.","Узнаваемый, цельный бренд."),image:XR_PHOTOS.branding,
    offers:[
      {sku:"branding_logo",title:l("Logo Signature","Signature logo","Logo đặc trưng","شعار مميز","Фирменный логотип"),detail:l("Une signature visuelle unique.","A unique visual signature.","Dấu ấn riêng.","بصمة بصرية فريدة.","Уникальный визуальный знак.")},
      {sku:"branding_identity",title:l("Brand Identity","Brand identity","Bộ nhận diện","هوية العلامة","Фирменный стиль"),detail:l("Un univers graphique cohérent.","A cohesive visual system.","Hệ thống hình ảnh thống nhất.","نظام بصري متناسق.","Цельная визуальная система.")},
      {sku:"branding_full",title:l("Full Brand Suite","Full brand suite","Bộ thương hiệu đầy đủ","حزمة العلامة الكاملة","Полный бренд-пакет"),detail:l("Une identité de marque complète.","A complete brand identity.","Nhận diện thương hiệu toàn diện.","هوية علامة متكاملة.","Полная айдентика бренда.")}
    ] }
];
const ui = {
 title:l("Votre ambition. Notre expertise.","Your ambition. Our expertise.","Tham vọng của bạn. Chuyên môn của chúng tôi.","طموحك. خبرتنا.","Ваши амбиции. Наш опыт."),
 intro:l("Choisissez vos prestations. Composez votre projet, à votre rythme.","Choose your services and build your project at your own pace.","Chọn dịch vụ và xây dựng dự án theo ý bạn.","اختر خدماتك وابن مشروعك حسب وتيرتك.","Выберите услуги и соберите свой проект."),
 selection:l("Votre sélection","Your selection","Lựa chọn của bạn","اختياراتك","Ваш выбор"),
 once:l("Ponctuel","One-time","Một lần","مرة واحدة","Разово"),
 monthly:l("Mensuel","Monthly","Hàng tháng","شهريًا","В месяц"),
 empty:l("Sélectionnez une formule pour commencer.","Select a plan to get started.","Chọn gói để bắt đầu.","اختر خطة للبدء.","Выберите тариф для начала."),
 tax:l("Prix de référence en EUR ; taxes et conditions confirmées avant paiement.","EUR reference prices; taxes and terms confirmed before payment.","Giá tham chiếu EUR; thuế và điều kiện xác nhận trước thanh toán.","أسعار مرجعية باليورو؛ تُؤكد الضرائب والشروط قبل الدفع.","Цены в EUR; налоги и условия уточняются до оплаты."),
 checkout:l("Continuer vers le paiement","Continue to checkout","Tiếp tục thanh toán","متابعة الدفع","Перейти к оплате"),
 quote:l("Demander un devis","Request a quote","Yêu cầu báo giá","طلب عرض سعر","Запросить смету"),
 consent:l("J'accepte la durée minimale d'engagement affichée pour l'abonnement choisi.","I accept the minimum commitment displayed for the selected subscription.","Tôi chấp nhận thời hạn cam kết tối thiểu của gói đã chọn.","أوافق على الحد الأدنى للالتزام الموضح للاشتراك المحدد.","Я принимаю указанный минимальный срок подписки."),
 unavailable:l("Le paiement en ligne n'est pas disponible actuellement. Vous pouvez toujours demander un devis.","Online payment is currently unavailable. You can still request a quote.","Hiện chưa thể thanh toán trực tuyến. Bạn vẫn có thể yêu cầu báo giá.","الدفع الإلكتروني غير متاح حاليًا. يمكنك طلب عرض سعر.","Онлайн-оплата пока недоступна. Вы можете запросить смету."),
 pending:l("Ouverture du paiement…","Opening checkout…","Đang mở thanh toán…","جارٍ فتح الدفع…","Открытие оплаты…"),
 details:l("Voir toutes les prestations","See all services","Xem tất cả dịch vụ","عرض جميع الخدمات","Все услуги")
};
function product(sku: CheckoutProductId): CheckoutProduct { return CHECKOUT_PRODUCTS[sku]; }

export function CommerceExperience() {
 const { lang, t }=useLang();
 const { addItem, open }=useCart();
 const [selected,setSelected]=useState<CheckoutProductId[]>([]);
 const [accepted,setAccepted]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState(false);
 const offers=groups.flatMap(g=>g.offers.map(o=>({...o,group:g}))).filter(o=>selected.includes(o.sku));
 const once=offers.reduce((v,o)=>v+(product(o.sku).interval==="once"?product(o.sku).amountEur:0),0);
 const monthly=offers.reduce((v,o)=>v+(product(o.sku).interval==="month"?product(o.sku).amountEur:0),0);
 const needsConsent=offers.some(o=>Boolean(product(o.sku).commitmentMonths));
 const money=(n:number)=>new Intl.NumberFormat(lang==="vi"?"vi-VN":lang==="ar"?"ar":lang==="ru"?"ru-RU":lang==="en"?"en-GB":"fr-FR",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(n);
 function toggle(group:Group,sku:CheckoutProductId){
   setSelected(prev=>prev.includes(sku)?prev.filter(x=>x!==sku):[...prev.filter(x=>!group.offers.some(o=>o.sku===x)),sku]);
   setAccepted(false);setError(false);
 }
 function quote(){
   offers.forEach(o=>{const p=product(o.sku);addItem({id:o.sku,serviceId:o.group.id,serviceName:t(o.group.title),planName:t(o.title),priceEur:p.amountEur,period:p.interval,periodLabel:getPeriodShortLabel(p.interval,lang),commitment:p.commitmentMonths?getCommitmentLabel(p.commitmentMonths,lang):undefined});});
   open();
 }
 async function checkout(){
   if(!selected.length||busy||(needsConsent&&!accepted))return;
   setBusy(true);setError(false);
   try{
     const response=await fetch("/api/create-checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"checkout",selectedServices:selected,currency:"eur",acceptCommitmentTerms:accepted})});
     const result=await response.json() as {url?:string};
     if(!response.ok||!result.url)throw new Error("Checkout unavailable");
     const url=new URL(result.url);
     if(url.protocol!=="https:"||url.hostname!=="checkout.stripe.com")throw new Error("Unexpected checkout host");
     window.location.assign(url.href);
   }catch{setError(true);setBusy(false);}
 }
 return (
 <section id="commerce" className="scroll-mt-20 bg-[#F7F3ED] px-4 py-16 text-[#201A15] sm:px-8 sm:py-24">
  <div className="mx-auto max-w-[1450px]">
   <div className="mb-9 max-w-3xl">
    <h2 className="font-serif text-4xl leading-[1.05] tracking-tight sm:text-6xl">{t(ui.title)}</h2>
    <p className="mt-4 text-base leading-relaxed text-[#62574A] sm:text-lg">{t(ui.intro)}</p>
   </div>
   <div className="grid gap-5 lg:grid-cols-3">
    {groups.map(group=><article key={group.id} className="overflow-hidden rounded-2xl border border-[#E0D5C6] bg-[#FFFCF7] shadow-[0_12px_40px_rgba(75,45,22,.07)]">
      <div className="relative isolate h-48 overflow-hidden bg-[#2C241C] sm:h-56">
       <img src={group.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-80"/>
       <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"/>
       <div className="absolute bottom-0 start-0 p-5 text-white"><h3 className="font-serif text-3xl drop-shadow-sm">{t(group.title)}</h3></div>
      </div>
      <div className="p-5">
       <p className="mb-5 min-h-12 text-[15px] leading-relaxed text-[#62574A]">{t(group.description)}</p>
       <div className="space-y-2">
        {group.offers.map(o=>{const p=product(o.sku);const active=selected.includes(o.sku);return <button key={o.sku} type="button" disabled={busy} aria-pressed={active} onClick={()=>toggle(group,o.sku)} className={"w-full rounded-xl border p-3.5 text-start transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A633B] "+(active?"border-[#8A633B] bg-[#F0E6D7]":"border-[#E6DFD4] bg-white hover:border-[#8A633B]")}>
         <span className="flex items-start justify-between gap-2"><span className="font-semibold">{t(o.title)}</span><span className="shrink-0 font-semibold tabular-nums">{money(p.amountEur)}{getPeriodShortLabel(p.interval,lang)} {active&&<Check className="ms-1 inline h-4 w-4 text-[#80572E]"/>}</span></span>
         <span className="mt-1 block text-sm leading-relaxed text-[#65594C]">{t(o.detail)}</span>
         {p.commitmentMonths&&<span className="mt-1 block text-sm font-medium text-[#80572E]">{getCommitmentLabel(p.commitmentMonths,lang)} · {money(p.amountEur*p.commitmentMonths)}</span>}
        </button>})}
       </div>
      </div>
     </article>)}
   </div>
   <div className="mt-6 rounded-2xl bg-[#211A15] p-5 text-[#FBF6EC] sm:p-7">
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-center">
     <div aria-live="polite"><h3 className="flex items-center gap-2 text-lg font-semibold"><ShoppingBag className="h-5 w-5"/>{t(ui.selection)} ({selected.length})</h3>
      {offers.length===0?<p className="mt-2 text-sm text-[#E0D1BF]">{t(ui.empty)}</p>:<ul className="mt-2 space-y-1 text-sm text-[#E0D1BF]">{offers.map(o=><li key={o.sku}>{t(o.group.title)} · {t(o.title)}</li>)}</ul>}
      <div className="mt-4 flex flex-wrap gap-8"><div><p className="text-sm text-[#D4C2AA]">{t(ui.once)}</p><p className="font-serif text-3xl tabular-nums">{money(once)}</p></div><div><p className="text-sm text-[#D4C2AA]">{t(ui.monthly)}</p><p className="font-serif text-3xl tabular-nums">{money(monthly)}{getPeriodShortLabel("month",lang)}</p></div></div>
     </div>
     <div className="space-y-3">
      {needsConsent&&<label className="flex items-start gap-3 text-sm leading-relaxed"><input type="checkbox" checked={accepted} disabled={busy} onChange={e=>setAccepted(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#B78A56]"/><span>{t(ui.consent)}</span></label>}
      <button type="button" disabled={!selected.length||busy||(needsConsent&&!accepted)} onClick={checkout} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#E4C69E] px-5 py-3 font-semibold text-[#211A15] hover:bg-[#F6DBB3] disabled:cursor-not-allowed disabled:opacity-50"><LockKeyhole className="h-4 w-4"/>{t(busy?ui.pending:ui.checkout)}</button>
      <button type="button" disabled={!selected.length||busy} onClick={quote} className="min-h-12 w-full rounded-full border border-[#BCA58D] px-5 py-3 font-semibold hover:bg-white/10 disabled:opacity-50">{t(ui.quote)}</button>
      {error&&<p role="alert" className="rounded-lg bg-white/10 p-3 text-sm text-[#FCE5C3]">{t(ui.unavailable)}</p>}
      <p className="text-sm leading-relaxed text-[#D4C2AA]">{t(ui.tax)}</p>
     </div>
    </div>
   </div>
   <a href="#services" className="mt-6 inline-flex min-h-12 items-center gap-2 font-semibold text-[#6B4A2D] underline underline-offset-4">{t(ui.details)} <ArrowUpRight className="h-4 w-4"/></a>
  </div>
 </section>
 );
}
