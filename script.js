// Popup elements
const popup = document.createElement('div');
popup.id = 'product-popup';
popup.className = 'popup';
popup.innerHTML = `
  <div class="popup-content">
    <span class="close-popup">&times;</span>
    <img id="popup-img" src="" alt="" style="width: 100%; height: 180px; object-fit: cover; border-radius: 8px;">
    <h3 id="popup-title" style="margin: 10px 0;"></h3>
    <p id="popup-price"></p>
    <div class="quantity-selector">
      <label>Miqdar: </label>
      <button id="decrease-qty">-</button>
      <input type="number" id="product-quantity" value="1" min="1">
      <button id="increase-qty">+</button>
    </div>
    <button id="add-to-cart" class="btn orange" style="margin-top: 10px;">Səbətə əlavə et</button>
  </div>`;
document.body.appendChild(popup);

const popupImg = document.getElementById('popup-img');
const popupTitle = document.getElementById('popup-title');
const popupPrice = document.getElementById('popup-price');
const addToCartBtn = document.getElementById('add-to-cart');
const closePopup = document.querySelector('.close-popup');
const productQuantity = document.getElementById('product-quantity');
const decreaseQty = document.getElementById('decrease-qty');
const increaseQty = document.getElementById('increase-qty');

// Cart panel
const cartPanel = document.createElement('div');
cartPanel.id = 'cart-panel';
cartPanel.className = 'cart-panel';
cartPanel.innerHTML = `
  <h3>Səbət</h3>
  <div id="cart-items"></div>
  <p>Ümumi: <span id="cart-total">0</span> AZN</p>
  <button id="checkout" class="btn orange">Sifariş et</button>`;
document.body.appendChild(cartPanel);

const cartBtn = document.querySelector('.səbət');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout');
const cartCountBadge = document.getElementById('cart-count-badge'); 

let cart = [];
let currentProduct = null;

// ==================================================================
// YENİ: BƏYƏNMƏ (ÜREK) SİSTEMİ - YADDAŞDA SAXLAMAQ ÜÇÜN
// ==================================================================

// Səhifə açılanda bəyənilmiş elanları yüklə
function loadLikes() {
  const likedProducts = JSON.parse(localStorage.getItem('likedProducts')) || [];
  
  document.querySelectorAll('.mehsul-karti').forEach(card => {
    const title = card.querySelector('.basliq').innerText.trim();
    
    // Əgər bu elan yaddaşda varsa, ürəyi qırmızı et
    if (likedProducts.includes(title)) {
      const heart = card.querySelector('.sevimli-ikonu');
      if(heart) heart.classList.add('heart-filled');
    }
  });
}

// Bəyənməni yaddaşa yaz və ya sil
function toggleLikeStorage(title) {
  let likedProducts = JSON.parse(localStorage.getItem('likedProducts')) || [];
  
  if (likedProducts.includes(title)) {
    // Artıq varsa, silirik (bəyənməni ləğv et)
    likedProducts = likedProducts.filter(t => t !== title);
  } else {
    // Yoxdursa, əlavə edirik
    likedProducts.push(title);
  }
  
  localStorage.setItem('likedProducts', JSON.stringify(likedProducts));
}

// Ürək ikonuna klik funksiyası (Yenilənmiş)
function addHeartListener(heart) {
  heart.addEventListener('click', (e) => {
    e.stopPropagation(); 
    heart.classList.toggle('heart-filled'); 

    // Kartın başlığını tapırıq (unikal açar kimi istifadə edirik)
    const card = heart.closest('.mehsul-karti');
    const title = card.querySelector('.basliq').innerText.trim();
    
    // Yaddaşı yeniləyirik
    toggleLikeStorage(title);
  });
}

// ==================================================================
// FUNKSİONALLIĞI TƏKRAR İSTİFADƏ ETMƏK ÜÇÜN FUNKSİYALAR
// ==================================================================

function addCardPopupListener(card) {
  card.addEventListener('click', (event) => {
    if (event.target.classList.contains('sevimli-ikonu')) {
      return;
    }
    
    const img = card.querySelector('img').src;
    const title = card.querySelector('.basliq').innerText;
    const priceText = card.querySelector('.qiymet').innerText;
    const price = parseInt(priceText.replace(/\D/g,'')) || 0;

    popupImg.src = img;
    popupTitle.innerText = title;
    popupPrice.innerText = priceText;
    productQuantity.value = 1; 
    currentProduct = {img, title, price, quantity: 1};

    popup.style.display = 'flex';
  });
}

// Mövcud kartlara listenerləri əlavə et
document.querySelectorAll('.mehsul-karti').forEach(card => {
  addCardPopupListener(card);
});

document.querySelectorAll('.sevimli-ikonu').forEach(heart => {
  addHeartListener(heart);
});

// Səhifə yüklənən kimi bəyənmələri yoxla
loadLikes();


// ==================================================================
// Popup və Səbət Logikası 
// ==================================================================

closePopup.addEventListener('click', () => {
  popup.style.display = 'none';
});

decreaseQty.addEventListener('click', () => {
  if(productQuantity.value > 1) productQuantity.value--;
});
increaseQty.addEventListener('click', () => {
  productQuantity.value++;
});

addToCartBtn.addEventListener('click', () => {
  if(currentProduct){
    currentProduct.quantity = parseInt(productQuantity.value);
    const existing = cart.find(item => item.title === currentProduct.title);
    if(existing){
      existing.quantity += currentProduct.quantity;
    } else {
      cart.push({...currentProduct});
    }
    updateCart();
    popup.style.display = 'none';
  }
});

cartBtn.addEventListener('click', () => {
    if(cartPanel.style.display === 'flex') {
        cartPanel.style.display = 'none';
    } else {
        cartPanel.style.display = 'flex';
    }
});

function updateCart(){
  cartItemsContainer.innerHTML = '';
  let total = 0;
  let count = 0; 

  cart.forEach((item, index) => {
    const div = document.createElement('div');
    div.classList.add('cart-item');
    div.innerHTML = `
      <span>${item.title}</span>
      <div class="cart-quantity">
        <button onclick="changeQuantity(${index}, -1)">-</button>
        <input type="number" value="${item.quantity}" min="1" onchange="manualChange(${index}, this.value)">
        <button onclick="changeQuantity(${index}, 1)">+</button>
        <span>${item.price * item.quantity} AZN</span>
        <button onclick="removeCartItem(${index})">×</button>
      </div>
    `;
    cartItemsContainer.appendChild(div);
    total += item.price * item.quantity;
    count += item.quantity; 
  });
  
  cartTotal.innerText = total;
  
  cartCountBadge.innerText = count;
  if(count > 0) {
      cartCountBadge.style.display = 'flex';
  } else {
      cartCountBadge.style.display = 'none';
  }
}

window.changeQuantity = (index, delta) => {
  cart[index].quantity += delta;
  if(cart[index].quantity < 1) cart[index].quantity = 1;
  updateCart();
};

window.manualChange = (index, value) => {
  const v = parseInt(value);
  if(!isNaN(v) && v > 0){
    cart[index].quantity = v;
    updateCart();
  }
}

function removeCartItem(index){
  cart.splice(index, 1);
  updateCart();
}

checkoutBtn.addEventListener('click', () => {
  if(cart.length > 0){
    alert('Sifarişiniz qəbul oldu, çatdırılır...');
    cart = [];
    updateCart();
    cartPanel.style.display = 'none';
  }
});

// ==================================================================
// AUTHENTICATION (GİRİŞ/ÇIXIŞ) SİSTEMİ
// ==================================================================

const loginModal = document.getElementById("loginModal");
const loginButton = document.getElementById("loginButton");
const closeBtn = document.querySelector("#loginModal .close"); 
const tabLinks = document.querySelectorAll(".tablink");
const tabContents = document.querySelectorAll(".tab-content");
const loggedInMenu = document.getElementById("loggedInMenu");
const userNameDisplay = document.getElementById("userNameDisplay");
const logoutButton = document.getElementById("logoutButton");

function updateAuthUI() {
  const activeUser = localStorage.getItem('activeUser');
  
  if (activeUser) {
    loginButton.style.display = "none";
    loggedInMenu.style.display = "flex";
    userNameDisplay.innerText = activeUser;
  } else {
    loginButton.style.display = "block";
    loggedInMenu.style.display = "none";
    userNameDisplay.innerText = "";
  }
}
updateAuthUI();

loginButton.addEventListener("click", () => loginModal.style.display = "block");
closeBtn.addEventListener("click", () => loginModal.style.display = "none");


tabLinks.forEach(tab => {
  tab.addEventListener("click", () => {
    tabLinks.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    tabContents.forEach(tc => tc.style.display = "none");
    document.getElementById(tab.dataset.tab).style.display = "flex";
  });
});

document.getElementById("registerBtn").addEventListener("click", () => {
  const username = document.getElementById("registerUsername").value.trim();
  const password = document.getElementById("registerPassword").value.trim();
  if(username && password){
    localStorage.setItem("user_" + username, password);
    alert("Qeydiyyat tamamlandı!");
    document.getElementById("registerUsername").value = "";
    document.getElementById("registerPassword").value = "";
  } else {
    alert("Bütün sahələri doldurun!");
  }
});

document.getElementById("loginBtn").addEventListener("click", () => {
  const username = document.getElementById("loginUsername").value.trim();
  const password = document.getElementById("loginPassword").value.trim();
  if(localStorage.getItem("user_" + username) === password){
    localStorage.setItem("activeUser", username);
    alert("Daxil oldunuz!");
    loginModal.style.display = "none";
    updateAuthUI();
  } else {
    alert("Ad və ya şifrə səhvdir!");
  }
});

logoutButton.addEventListener("click", () => {
  localStorage.removeItem("activeUser");
  location.reload();
});


// ==================================================================
// YENİ ELAN FUNKSİYASI
// ==================================================================
const newElanButton = document.getElementById("newElanButton");
const newElanModal = document.getElementById("newElanModal");
const closeElanModalBtn = document.querySelector("#newElanModal .close");
const addElanBtn = document.getElementById("addElanBtn");
const productContainer = document.querySelector(".mehsul-siyahisi-konteyner");

newElanButton.addEventListener("click", () => {
  const activeUser = localStorage.getItem('activeUser');
  if (!activeUser) {
    alert("Giriş edin!");
  } else {
    newElanModal.style.display = "block";
  }
});

closeElanModalBtn.addEventListener("click", () => {
  newElanModal.style.display = "none";
});


addElanBtn.addEventListener("click", () => {
  const imgLink = document.getElementById("elanImgLink").value;
  const title = document.getElementById("elanTitle").value;
  const price = document.getElementById("elanPrice").value;

  if (imgLink && title && price) {
    const newCard = document.createElement("div");
    newCard.classList.add("mehsul-karti");
    newCard.innerHTML = `
      <div class="sekil-sahesi">
          <img src="${imgLink}" alt="${title}">
          <span class="sevimli-ikonu">♡</span>
          <span class="premium-nisani">🔥</span>
      </div>
      <div class="kart-melumati">
          <div class="qiymet">${price} AZN</div>
          <div class="basliq">${title}</div>
          <div class="unvan-tarix">Bakı, bugün</div>
      </div>
    `;
    productContainer.prepend(newCard);
    addCardPopupListener(newCard);
    addHeartListener(newCard.querySelector('.sevimli-ikonu'));
    document.getElementById("elanImgLink").value = "";
    document.getElementById("elanTitle").value = "";
    document.getElementById("elanPrice").value = "";
    newElanModal.style.display = "none";
  } else {
    alert("Zəhmət olmasa bütün xanaları doldurun!");
  }
});

// ==================================================================
// AXTARIŞ (SEARCH) BAR LOGIKASI
// ==================================================================
const searchButton = document.querySelector(".search-bar button");
const searchInput = document.querySelector(".search-bar input");

searchButton.addEventListener("click", () => {
    const searchTerm = searchInput.value.trim();
    alert("Mehsul tapılmadı");
    searchInput.value = ""; 
});


// ==================================================================
// SIDEBAR (MENU) LOGIKASI
// ==================================================================
const menuToggle = document.getElementById('menu-toggle');
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('overlay');
const closeSidebarBtn = document.getElementById('close-sidebar');

function openSidebar() {
  sidebar.classList.add('open');
  overlay.classList.add('open');
}

function closeSidebar() {
  sidebar.classList.remove('open');
  overlay.classList.remove('open');
}

menuToggle.addEventListener('click', (e) => {
  e.stopPropagation(); 
  kataloqMenu.classList.remove('show'); 
  
  if (sidebar.classList.contains('open')) {
    closeSidebar();
  } else {
    openSidebar();
  }
  closeSubCategoryMenu();
});

overlay.addEventListener('click', closeSidebar);
closeSidebarBtn.addEventListener('click', closeSidebar);


// ==================================================================
// KATALOQ DROPDOWN LOGIKASI
// ==================================================================
const kataloqButton = document.getElementById('kataloqButton');
const kataloqMenu = document.getElementById('kataloq-menu');

kataloqButton.addEventListener('click', (e) => {
  e.stopPropagation(); 
  closeSidebar(); 
  kataloqMenu.classList.toggle('show');
  
  closeSubCategoryMenu();
});


// ==================================================================
// SUB-KATEQORİYA MENYU LOGIKASI
// ==================================================================

const subcategoryData = {
  'neqliyyat': `
    <div class="subcategory-header"><a href="#">Bütün elanlar <span>(91763)</span></a></div>
    <div class="subcategory-content">
      <div class="subcategory-link"><a href="#">Ehtiyat hissələri və aksesuarlar <span>(79905)</span></a></div>
      <div class="subcategory-link"><a href="#">Avtomobillər <span>(6534)</span></a></div>
      <div class="subcategory-link"><a href="#">Motosikletlər və mopedlər <span>(1303)</span></a></div>
      <div class="subcategory-link"><a href="#">Aqrotexnika <span>(746)</span></a></div>
      <div class="subcategory-link"><a href="#">Qeydiyyat nişanları <span>(969)</span></a></div>
      <div class="subcategory-link"><a href="#">Su nəqliyyatı <span>(116)</span></a></div>
      <div class="subcategory-link"><a href="#">Tikinti texnikası <span>(80)</span></a></div>
      <div class="subcategory-link"><a href="#">Yük maşınları <span>(120)</span></a></div>
      <div class="subcategory-link"><a href="#">Avtobuslar <span>(90)</span></a></div>
    </div>`,
  'elektronika': `
    <div class="subcategory-header"><a href="#">Bütün elanlar <span>(55120)</span></a></div>
    <div class="subcategory-content">
      <div class="subcategory-link"><a href="#">Telefonlar və aksesuarlar <span>(30100)</span></a></div>
      <div class="subcategory-link"><a href="#">Kompyuterlər və aksesuarlar <span>(15200)</span></a></div>
      <div class="subcategory-link"><a href="#">Oyunlar və konsollar <span>(3100)</span></a></div>
      <div class="subcategory-link"><a href="#">Audio və video texnika <span>(4500)</span></a></div>
      <div class="subcategory-link"><a href="#">Foto texnika <span>(2220)</span></a></div>
    </div>`,
  'ev-bag': `
    <div class="subcategory-header"><a href="#">Bütün elanlar <span>(40100)</span></a></div>
    <div class="subcategory-content">
      <div class="subcategory-link"><a href="#">Mebellər <span>(15000)</span></a></div>
      <div class="subcategory-link"><a href="#">Ev əşyaları <span>(10100)</span></a></div>
      <div class="subcategory-link"><a href="#">Bağ üçün <span>(3000)</span></a></div>
      <div class="subcategory-link"><a href="#">Təmir və tikinti <span>(12000)</span></a></div>
    </div>`,
  'ehtiyat-hisseleri': `
    <div class="subcategory-header"><a href="#">Bütün elanlar <span>(79905)</span></a></div>
    <div class="subcategory-content">
      <div class="subcategory-link"><a href="#">Avtomobil ehtiyat hissələri <span>(70000)</span></a></div>
      <div class="subcategory-link"><a href="#">Aksesuarlar <span>(5000)</span></a></div>
      <div class="subcategory-link"><a href="#">Motosiklet ehtiyat hissələri <span>(4905)</span></a></div>
    </div>`,
  'dasinmaz-emlak': `
    <div class="subcategory-header"><a href="#">Bütün elanlar <span>(60300)</span></a></div>
    <div class="subcategory-content">
      <div class="subcategory-link"><a href="#">Mənzillər <span>(30000)</span></a></div>
      <div class="subcategory-link"><a href="#">Həyət evləri <span>(15000)</span></a></div>
      <div class="subcategory-link"><a href="#">Obyektlər <span>(10300)</span></a></div>
      <div class="subcategory-link"><a href="#">Torpaq sahələri <span>(5000)</span></a></div>
    </div>`,
  'xidmetler': `
    <div class="subcategory-header"><a href="#">Bütün elanlar <span>(25000)</span></a></div>
    <div class="subcategory-content">
      <div class="subcategory-link"><a href="#">Təmir və tikinti <span>(5000)</span></a></div>
      <div class="subcategory-link"><a href="#">Avto xidmətlər <span>(3000)</span></a></div>
      <div class="subcategory-link"><a href="#">Tərcümə <span>(1000)</span></a></div>
      <div class="subcategory-link"><a href="#">Gözəllik və sağlamlıq <span>(6000)</span></a></div>
      <div class="subcategory-link"><a href="#">Təhsil və kurslar <span>(10000)</span></a></div>
    </div>`,
  'sexsi-esyalar': `
    <div class="subcategory-header"><a href="#">Bütün elanlar <span>(35000)</span></a></div>
    <div class="subcategory-content">
      <div class="subcategory-link"><a href="#">Geyim <span>(15000)</span></a></div>
      <div class="subcategory-link"><a href="#">Ayaqqabılar <span>(8000)</span></a></div>
      <div class="subcategory-link"><a href="#">Aksesuarlar <span>(7000)</span></a></div>
      <div class="subcategory-link"><a href="#">Saatlar <span>(5000)</span></a></div>
    </div>`,
  'telefonlar': `
    <div class="subcategory-header"><a href="#">Bütün elanlar <span>(30100)</span></a></div>
    <div class="subcategory-content">
      <div class="subcategory-link"><a href="#">Mobil telefonlar <span>(20000)</span></a></div>
      <div class="subcategory-link"><a href="#">Aksesuarlar <span>(5100)</span></a></div>
      <div class="subcategory-link"><a href="#">Nömrələr <span>(5000)</span></a></div>
    </div>`,
  'hobbi-asude': `
    <div class="subcategory-header"><a href="#">Bütün elanlar <span>(12000)</span></a></div>
    <div class="subcategory-content">
      <div class="subcategory-link"><a href="#">İdman və istirahət <span>(5000)</span></a></div>
      <div class="subcategory-link"><a href="#">Musiqi alətləri <span>(3000)</span></a></div>
      <div class="subcategory-link"><a href="#">Kitablar və jurnallar <span>(4000)</span></a></div>
    </div>`,
  'meiset-texnikasi': `
    <div class="subcategory-header"><a href="#">Bütün elanlar <span>(9000)</span></a></div>
    <div class="subcategory-content">
      <div class="subcategory-link"><a href="#">Soyuducular <span>(2000)</span></a></div>
      <div class="subcategory-link"><a href="#">Paltaryuyanlar <span>(2500)</span></a></div>
      <div class="subcategory-link"><a href="#">Tozsoranlar <span>(3000)</span></a></div>
      <div class="subcategory-link"><a href="#">Digər <span>(1500)</span></a></div>
    </div>`,
  'usaq-alemi': `
    <div class="subcategory-header"><a href="#">Bütün elanlar <span>(18000)</span></a></div>
    <div class="subcategory-content">
      <div class="subcategory-link"><a href="#">Uşaq geyimləri <span>(8000)</span></a></div>
      <div class="subcategory-link"><a href="#">Oyuncaqlar <span>(5000)</span></a></div>
      <div class="subcategory-link"><a href="#">Uşaq arabaları <span>(3000)</span></a></div>
      <div class="subcategory-link"><a href="#">Məktəb ləvazimatları <span>(2000)</span></a></div>
    </div>`,
  'heyvanlar': `
    <div class="subcategory-header"><a href="#">Bütün elanlar <span>(7000)</span></a></div>
    <div class="subcategory-content">
      <div class="subcategory-link"><a href="#">Pişiklər <span>(2500)</span></a></div>
      <div class="subcategory-link"><a href="#">İtlər <span>(2000)</span></a></div>
      <div class="subcategory-link"><a href="#">Quşlar <span>(1500)</span></a></div>
      <div class="subcategory-link"><a href="#">Digər heyvanlar <span>(1000)</span></a></div>
    </div>`,
  'is-elanlari': `
    <div class="subcategory-header"><a href="#">Bütün elanlar <span>(5000)</span></a></div>
    <div class="subcategory-content">
      <div class="subcategory-link"><a href="#">Vakansiyalar <span>(4000)</span></a></div>
      <div class="subcategory-link"><a href="#">İş axtarıram <span>(1000)</span></a></div>
    </div>`,
  'mektebliler-ucun': `
    <div class="subcategory-header"><a href="#">Bütün elanlar <span>(3000)</span></a></div>
    <div class="subcategory-content">
      <div class="subcategory-link"><a href="#">Məktəb ləvazimatları <span>(1000)</span></a></div>
      <div class="subcategory-link"><a href="#">Hazırlıq kursları <span>(2000)</span></a></div>
    </div>`,
  'kataloq-menu': `
    <div class="subcategory-header"><a href="#">Bütün kataloq <span>(1000)</span></a></div>
    <div class="subcategory-content">
      <div class="subcategory-link"><a href="#">Şirkətlər <span>(500)</span></a></div>
      <div class="subcategory-link"><a href="#">Fərdi şəxslər <span>(500)</span></a></div>
    </div>`,
  'magazalar': `
    <div class="subcategory-header"><a href="#">Bütün mağazalar <span>(500)</span></a></div>
    <div class="subcategory-content">
      <div class="subcategory-link"><a href="#">Elektronika mağazaları <span>(100)</span></a></div>
      <div class="subcategory-link"><a href="#">Mebel mağazaları <span>(200)</span></a></div>
      <div class="subcategory-link"><a href="#">Geyim mağazaları <span>(200)</span></a></div>
    </div>`
};

let currentOpenCategory = null; 
const subcategoryMenu = document.getElementById('subcategory-menu');
const allCategories = document.querySelectorAll('.categories .category');

function closeSubCategoryMenu() {
  if (currentOpenCategory) {
    subcategoryMenu.classList.remove('open');
    allCategories.forEach(c => c.classList.remove('active'));
    currentOpenCategory = null;
  }
}

allCategories.forEach(category => {
  category.addEventListener('click', (e) => {
    e.stopPropagation(); 
    
    kataloqMenu.classList.remove('show');
    closeSidebar();
    
    const target = category.dataset.target;

    if (!target || !subcategoryData[target]) {
      closeSubCategoryMenu();
      return;
    }

    if (currentOpenCategory === target) {
      closeSubCategoryMenu();
    } else {
      allCategories.forEach(c => c.classList.remove('active'));
      category.classList.add('active');
      subcategoryMenu.innerHTML = subcategoryData[target];
      subcategoryMenu.classList.add('open');
      currentOpenCategory = target;
    }
  });
});


// ==================================================================
// ÜMUMİ PƏNCƏRƏ KLİK
// ==================================================================
window.addEventListener('click', (e) => {
  
  if (e.target === loginModal) {
    loginModal.style.display = "none";
  }
  
  if (e.target === newElanModal) {
    newElanModal.style.display = "none";
  }
  
  if (!kataloqMenu.contains(e.target) && e.target !== kataloqButton) {
    kataloqMenu.classList.remove('show'); 
  }
  
  if (!subcategoryMenu.contains(e.target) && !e.target.closest('.category')) {
    closeSubCategoryMenu();
  }
});