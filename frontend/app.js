/*************************************************
 * CONFIG
 *************************************************/

const TOKEN_PRICES = {
  TK1: 2,
  TK2: 10,
};

// enum из контракта (0/1/2)
const ProjectStatus = {
  ACTIVE: 0,
  SUCCESS: 1,
  FAILED: 2,
};

// ⚠️ ВСТАВЬ АДРЕСА ИЗ ПОСЛЕДНЕГО ignition deploy (deployed_addresses.json)
const CONTRACTS = {
  CROWDFUNDING: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
  TK1: "PASTE_TK1_ADDRESS",
  TK2: "PASTE_TK2_ADDRESS",
  RT: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
};

/*************************************************
 * GLOBAL STATE
 *************************************************/

let provider;
let signer;
let userAddress;

let crowdfundingAbi;
let erc20Abi;

/*************************************************
 * ABI LOADING
 *************************************************/

async function loadABI(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load ABI: ${path}`);
  return res.json();
}

async function initABIs() {
  crowdfundingAbi = await loadABI("./abi/Crowdfunding.json");
  erc20Abi = await loadABI("./abi/ERC20.json");
}

const abisReady = initABIs();

/*************************************************
 * HELPERS
 *************************************************/

function mustHaveAddresses() {
  const vals = Object.values(CONTRACTS);
  const bad = vals.some((v) => !v || v.startsWith("PASTE_"));
  if (bad) {
    alert("В app.js не вставлены адреса контрактов (CONTRACTS). Возьми их из deployed_addresses.json");
    throw new Error("CONTRACTS not set");
  }
}

function short(addr) {
  if (!addr) return "-";
  return addr.slice(0, 6) + "..." + addr.slice(-4);
}

/*************************************************
 * CONNECT WALLET
 *************************************************/

document.getElementById("connectBtn").onclick = async () => {
  try {
    mustHaveAddresses();
    await abisReady;

    if (!window.ethereum) {
      alert("Install MetaMask");
      return;
    }

    provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);

    signer = await provider.getSigner();
    userAddress = await signer.getAddress();

    // верхняя строка "Connected: ..."
    const walletEl = document.getElementById("wallet");
    if (walletEl) walletEl.innerText = "Connected: " + userAddress;

    // профиль "Address: ..."
    const profileAddrEl = document.getElementById("profile-address");
    if (profileAddrEl) profileAddrEl.innerText = userAddress;

    await loadProfile();
    await loadProjects();
  } catch (e) {
    console.error(e);
    alert("Connect error. Открой консоль (F12) и скинь ошибку если не ясно.");
  }
};

/*************************************************
 * PROFILE (BALANCES)
 *************************************************/

async function loadTokenBalance(symbol, elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;

  const token = new ethers.Contract(CONTRACTS[symbol], erc20Abi, provider);

  const decimals = await token.decimals();
  const balance = await token.balanceOf(userAddress);

  el.innerText = ethers.formatUnits(balance, decimals);
}

async function loadProfile() {
  if (!provider || !userAddress) return;

  await loadTokenBalance("TK1", "bal-tk1");
  await loadTokenBalance("TK2", "bal-tk2");
  await loadTokenBalance("RT", "bal-rt");
}

/*************************************************
 * LOAD PROJECTS
 *************************************************/

function statusToText(status) {
  if (Number(status) === ProjectStatus.ACTIVE) return "🟢 Active";
  if (Number(status) === ProjectStatus.SUCCESS) return "🟡 Success";
  return "🔴 Failed";
}

async function loadProjects() {
  if (!provider || !userAddress) return;
  await abisReady;

  const contract = new ethers.Contract(
    CONTRACTS.CROWDFUNDING,
    crowdfundingAbi,
    provider
  );

  const countBN = await contract.projectCount();
  const count = Number(countBN);

  const container = document.getElementById("projects");
  if (!container) return;

  container.innerHTML = "";

  for (let i = 0; i < count; i++) {
    const p = await contract.projects(i);
    if (!p.exists) continue;

    const status = Number(await contract.getProjectStatus(i));

    const goal = Number(ethers.formatUnits(p.fundingGoal, 18));
    const donated = Number(ethers.formatUnits(p.totalDonated, 18));
    const progress =
      goal > 0 ? Math.min((donated / goal) * 100, 100).toFixed(1) : "0.0";

    const deadlineDate = new Date(Number(p.deadline) * 1000).toLocaleString();

    let actions = "";

    // DONATE
    if (status === ProjectStatus.ACTIVE) {
      actions = `
        <div style="display:flex; gap:8px; margin-top:10px;">
          <input id="amount-${i}" placeholder="Amount" style="flex:1;" />
          <select id="token-${i}">
            <option value="TK1">TK1</option>
            <option value="TK2">TK2</option>
          </select>
          <button onclick="donate(${i})">Donate</button>
        </div>
      `;
    }

    // WITHDRAW (только владелец и только SUCCESS)
    if (
      status === ProjectStatus.SUCCESS &&
      p.owner.toLowerCase() === userAddress.toLowerCase()
    ) {
      actions = `
        <div style="display:flex; gap:8px; margin-top:10px;">
          <select id="withdraw-token-${i}">
            <option value="TK1">TK1</option>
            <option value="TK2">TK2</option>
          </select>
          <button onclick="withdraw(${i})">Withdraw</button>
        </div>
      `;
    }

    // REFUND (FAILED)
    if (status === ProjectStatus.FAILED) {
      actions = `
        <div style="display:flex; gap:8px; margin-top:10px;">
          <select id="refund-token-${i}">
            <option value="TK1">TK1</option>
            <option value="TK2">TK2</option>
          </select>
          <button onclick="refund(${i})">Refund</button>
        </div>
      `;
    }

    const div = document.createElement("div");
    div.className = "project";

    div.innerHTML = `
      <h3>${p.title}</h3>

      <p><strong>Owner:</strong> ${short(p.owner)}</p>
      <p><strong>Goal:</strong> ${goal}</p>
      <p><strong>Donated:</strong> ${donated}</p>

      <div style="background:#e5e7eb;border-radius:6px;overflow:hidden;margin:6px 0;">
        <div style="width:${progress}%;background:#4f46e5;height:10px;"></div>
      </div>
      <p>${progress}% funded</p>

      <p><strong>Deadline:</strong> ${deadlineDate}</p>
      <p><strong>Status:</strong> ${statusToText(status)}</p>

      ${actions}
    `;

    container.appendChild(div);
  }
}

/*************************************************
 * CREATE PROJECT
 *************************************************/

document.getElementById("createBtn").onclick = async () => {
  try {
    mustHaveAddresses();
    await abisReady;

    if (!signer) {
      alert("Сначала Connect MetaMask");
      return;
    }

    const titleEl = document.getElementById("titleInput");
    const goalEl = document.getElementById("goalInput");
    const durationEl = document.getElementById("durationInput");

    const title = titleEl?.value?.trim();
    const goal = goalEl?.value?.trim();
    const duration = durationEl?.value?.trim();

    if (!title || !goal || !duration) {
      alert("Заполни title / goal / duration");
      return;
    }

    const contract = new ethers.Contract(
      CONTRACTS.CROWDFUNDING,
      crowdfundingAbi,
      signer
    );

    const tx = await contract.createProject(
      title,
      ethers.parseUnits(goal, 18),
      Number(duration)
    );
    await tx.wait();

    // очистка
    if (titleEl) titleEl.value = "";
    if (goalEl) goalEl.value = "";
    if (durationEl) durationEl.value = "";

    await loadProjects();
  } catch (e) {
    console.error(e);
    alert("CreateProject error. Открой консоль (F12) и скинь ошибку если надо.");
  }
};

/*************************************************
 * DONATE
 *************************************************/

async function donate(projectId) {
  try {
    await abisReady;

    const amountStr = document.getElementById(`amount-${projectId}`)?.value?.trim();
    const symbol = document.getElementById(`token-${projectId}`)?.value;

    if (!amountStr || Number(amountStr) <= 0) {
      alert("Amount должен быть > 0");
      return;
    }

    const token = new ethers.Contract(CONTRACTS[symbol], erc20Abi, signer);
    const decimals = await token.decimals();
    const parsedAmount = ethers.parseUnits(amountStr, decimals);

    // approve
    await (await token.approve(CONTRACTS.CROWDFUNDING, parsedAmount)).wait();

    // reward (RT) = USD * 10% (по твоей логике)
    const usdValue = Number(amountStr) * TOKEN_PRICES[symbol];
    const reward = (usdValue * 0.1).toString();

    const crowdfunding = new ethers.Contract(
      CONTRACTS.CROWDFUNDING,
      crowdfundingAbi,
      signer
    );

    await (await crowdfunding.donate(
      projectId,
      CONTRACTS[symbol],
      parsedAmount,
      ethers.parseUnits(reward, 18)
    )).wait();

    await loadProfile();
    await loadProjects();
  } catch (e) {
    console.error(e);
    alert("Donate error. Открой консоль (F12) и скинь ошибку если надо.");
  }
}

/*************************************************
 * WITHDRAW
 *************************************************/

async function withdraw(projectId) {
  try {
    await abisReady;

    const symbol = document.getElementById(`withdraw-token-${projectId}`)?.value;

    const contract = new ethers.Contract(
      CONTRACTS.CROWDFUNDING,
      crowdfundingAbi,
      signer
    );

    await (await contract.withdraw(projectId, CONTRACTS[symbol])).wait();
    await loadProjects();
  } catch (e) {
    console.error(e);
    alert("Withdraw error. Открой консоль (F12) и скинь ошибку если надо.");
  }
}

/*************************************************
 * REFUND
 *************************************************/

async function refund(projectId) {
  try {
    await abisReady;

    const symbol = document.getElementById(`refund-token-${projectId}`)?.value;

    const contract = new ethers.Contract(
      CONTRACTS.CROWDFUNDING,
      crowdfundingAbi,
      signer
    );

    await (await contract.refund(projectId, CONTRACTS[symbol])).wait();
    await loadProjects();
    await loadProfile();
  } catch (e) {
    console.error(e);
    alert("Refund error. Открой консоль (F12) и скинь ошибку если надо.");
  }
}

// чтобы кнопки onclick работали из HTML
window.donate = donate;
window.withdraw = withdraw;
window.refund = refund;