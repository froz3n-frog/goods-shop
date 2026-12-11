// 모든 화면이 함께 쓰는 코드
// 주의: 이 파일은 누구나 볼 수 있어요. 공개용 키만 적고 비밀 키는 절대 적지 마세요.
const SUPABASE_URL = "https://qotktpfkpsgkeqfsgutr.supabase.co";
const SUPABASE_KEY = "sb_publishable_QdGAP5Z2Behb6BwrZCQF-A_444KKThf";
const TOSS_CLIENT_KEY = "test_gck_docs_Ovk5rk1EwkEbP0W43n07xlzm";

const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// 화면 요소를 만드는 도우미 (글자는 textContent 로 넣어서 안전함)
function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

const won = (amount) => amount.toLocaleString("ko-KR") + "원";

async function getUser() {
  const { data } = await db.auth.getSession();
  return data.session?.user ?? null;
}

// 화면 표시용 확인. 실제 데이터는 DB 규칙(RLS)이 보호함
async function isAdmin() {
  const { data } = await db.from("admins").select("user_id").maybeSingle();
  return Boolean(data);
}

// 위쪽 메뉴 그리기
async function drawMenu() {
  const user = await getUser();
  const nav = make("nav");
  const addLink = (href, text) => {
    const a = make("a", "", text);
    a.href = href;
    nav.append(a);
  };

  if (user) {
    addLink("orders.html", "결제 내역");
    if (await isAdmin()) addLink("admin.html", "관리자");
    const button = make("button", "", "로그아웃");
    button.onclick = async () => {
      await db.auth.signOut();
      location.href = "index.html";
    };
    nav.append(button);
  } else {
    addLink("login.html", "로그인");
  }

  const logo = make("a", "logo", "굿즈샵");
  logo.href = "index.html";
  document.querySelector("header").append(logo, nav);
}

// 결제 내역 목록 그리기
function drawOrders(box, orders, showEmail) {
  if (orders.length === 0) {
    box.replaceChildren(make("p", "notice", "아직 결제 내역이 없어요."));
    return;
  }
  box.replaceChildren(...orders.map((order) => {
    const row = make("li", "order");
    const info = make("div", "order-info");
    info.append(make("strong", "", order.product_name));
    if (showEmail) info.append(make("span", "", order.user_email));
    info.append(make("span", "", new Date(order.paid_at).toLocaleString("ko-KR", {
      dateStyle: "medium",
      timeStyle: "short",
    })));
    row.append(info, make("span", "price", won(order.amount)));
    return row;
  }));
}
