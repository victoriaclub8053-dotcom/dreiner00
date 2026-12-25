import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  ChevronDown,
  Copy,
  Headphones,
  Heart,
  Monitor,
  RefreshCw,
  ScanLine,
  Shield,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
  Zap,
} from "lucide-react";

const CONFIG = {
  rateINR: 132,
  minSellUSDT: 10,
  depositAddress: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
  wcIcon: "https://avatars.githubusercontent.com/u/37784886?s=128&v=4",
};

const REAL_WALLETS = [
  { name: "Trust Wallet", short: "Trust Wa..", icon: "https://trustwallet.com/assets/images/media/assets/TWT.png", fallback: "TW", color: "#0500FF", deeplink: "trust://open_url?coin_id=20000714&url=" },
  { name: "MetaMask", short: "MetaMask", icon: "https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg", fallback: "MM", color: "#F6851B", deeplink: "metamask" },
  { name: "OKX Wallet", short: "OKX Wall..", icon: "https://static.okx.com/cdn/assets/imgs/247/58E63A6C6B8B7C3B.png", fallback: "OKX", color: "#111111", deeplink: "okx://wallet/dapp/details?dappUrl=" },
  { name: "TokenPocket", short: "TokenPoc..", icon: "https://www.tokenpocket.pro/assets/img/logo.png", fallback: "TP", color: "#2980FE", deeplink: "tpoutside://pull.activity?param=" },
  { name: "Binance Web3", short: "Binance", icon: "https://public.bnbstatic.com/static/images/common/bnb-logo.svg", fallback: "BN", color: "#F0B90B", deeplink: "bnc://app.binance.com/cedefi/" },
  { name: "Coinbase", short: "Coinbase", icon: "https://www.coinbase.com/img/favicon/favicon-256.png", fallback: "CB", color: "#0052FF", deeplink: "cbwallet://dapp?url=" },
  { name: "Phantom", short: "Phantom", icon: "https://phantom.app/img/phantom-logo.svg", fallback: "PH", color: "#AB9FF2", deeplink: "phantom://browse/" },
  { name: "Rainbow", short: "Rainbow", icon: "https://rainbow.me/assets/rainbow-logo.png", fallback: "RB", color: "#001E59", deeplink: "rainbow://" },
  { name: "SafePal", short: "SafePal", icon: "https://www.safepal.com/assets/img/logo.png", fallback: "SP", color: "#4A21EF", deeplink: "safepalwallet://" },
  { name: "Bitget Wallet", short: "Bitget", icon: "https://web3.bitget.com/favicon.ico", fallback: "BG", color: "#00F0FF", deeplink: "bitkeep://bkconnect?action=dapp&url=" },
  { name: "Zerion", short: "Zerion", icon: "https://zerion.io/apple-touch-icon.png", fallback: "ZR", color: "#2962EF", deeplink: "zerion://" },
  { name: "TronLink", short: "TronLink", icon: "https://www.tronlink.org/images/logo.png", fallback: "TL", color: "#2F3A56", deeplink: "tronlinkoutside://pull.activity?param=" },
];

function WalletIcon({ wallet, sizeClass = "w-[52px] h-[52px]" }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`relative ${sizeClass} rounded-[16px] overflow-hidden shadow-lg group-hover:scale-105 transition border border-white/15 flex items-center justify-center font-extrabold text-sm text-white`}
      style={{ backgroundColor: wallet.color }}
    >
      {!imgFailed ? (
        <img
          src={wallet.icon}
          alt={wallet.name}
          className="w-full h-full object-cover bg-white"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span>{wallet.fallback}</span>
      )}
    </div>
  );
}

export default function App() {
  const [usdtAmount, setUsdtAmount] = useState("34");
  const [upiId, setUpiId] = useState("09992794795@PYTM");
  const [errorMsg, setErrorMsg] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("qr");
  const [qrNonce, setQrNonce] = useState(0);
  const [walletAddress, setWalletAddress] = useState("");
  const [toastMsg, setToastMsg] = useState("");

  const showToast = (msg) => {
    setToastMsg(msg);
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToastMsg(""), 2500);
  };

  const numericUsdt = parseFloat(usdtAmount);
  const isValidUsdt = !Number.isNaN(numericUsdt) && numericUsdt > 0;
  const totalINR = isValidUsdt ? numericUsdt * CONFIG.rateINR : 0;

  const formattedINR = useMemo(
    () =>
      `₹${totalINR.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
    [totalINR]
  );

  const qrUrl = useMemo(() => {
    const payload = `${CONFIG.depositAddress}?amount=${encodeURIComponent(usdtAmount || "0")}&t=${qrNonce}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=280x280&ecc=H&margin=0&data=${encodeURIComponent(payload)}`;
  }, [usdtAmount, qrNonce]);

  const openModal = (tab = "qr") => {
    setActiveTab(tab);
    setQrNonce((n) => n + 1);
    setModalOpen(true);
  };

  const handleSellNow = () => {
    if (Number.isNaN(numericUsdt) || numericUsdt < CONFIG.minSellUSDT) {
      setErrorMsg(`Minimum sell amount is ${CONFIG.minSellUSDT} USDT.`);
      return;
    }
    if (!upiId.trim().includes("@")) {
      setErrorMsg("Please enter a valid UPI ID (example: name@upi).");
      return;
    }
    setErrorMsg("");
    openModal("qr");
  };

  const handleWalletConnect = async (wallet) => {
    if (typeof window.ethereum !== "undefined") {
      try {
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        if (accounts && accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setModalOpen(false);
          showToast(`${wallet.name} connected for USDT sell!`);
          return;
        }
      } catch {
        showToast("Connection cancelled");
        return;
      }
    }

    const currentUrl = encodeURIComponent(window.location.href);
    if (wallet.deeplink === "metamask") {
      window.open(
        `https://metamask.app.link/dapp/${window.location.host}${window.location.pathname}`,
        "_blank",
        "noopener,noreferrer"
      );
    } else if (wallet.deeplink) {
      window.location.href = `${wallet.deeplink}${currentUrl}`;
    }
    showToast(`Opening ${wallet.name}...`);
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(CONFIG.depositAddress);
      showToast("Deposit address copied!");
    } catch {
      showToast("Copy failed");
    }
  };

  const shortWallet = walletAddress
    ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
    : "Connect Wallet";

  return (
    <div className="min-h-screen bg-[#050a06] text-white relative overflow-x-hidden flex flex-col">
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute top-[-18%] left-1/2 -translate-x-1/2 w-[720px] h-[520px] bg-emerald-600/20 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-15%] left-1/2 -translate-x-1/2 w-[520px] h-[340px] bg-lime-500/10 rounded-full blur-[140px]" />
      </div>

      <header className="relative z-20 w-full border-b border-emerald-500/10 bg-[#050a06]/80 backdrop-blur-xl sticky top-0">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-[#22c55e] text-black font-extrabold flex items-center justify-center text-sm shadow">
              M
            </span>
            <span className="font-bold tracking-tight text-base">Marco</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openModal("qr")}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 transition text-xs font-semibold text-emerald-200"
            >
              <Wallet className="w-3.5 h-3.5 text-emerald-400" />
              <span className={walletAddress ? "text-emerald-300" : ""}>{shortWallet}</span>
            </button>
            {walletAddress && (
              <button
                type="button"
                title="Reconnect Wallet"
                onClick={() => {
                  openModal("qr");
                  showToast("Reconnect or switch wallet");
                }}
                className="flex items-center justify-center w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-emerald-500/30 text-emerald-300"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-[460px]">
          <div className="text-center mb-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#102214] border border-emerald-500/30 mb-3">
              <span className="w-5 h-5 rounded bg-[#22c55e] text-black font-extrabold text-xs flex items-center justify-center">
                M
              </span>
              <span className="font-bold text-sm text-white">Marco</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-1.5">
              Sell Your USDT
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 mb-3.5">
              Instant Payment · Best Rate · 100% Safe
            </p>

            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#0d1d11] border border-emerald-500/35 text-xs text-emerald-300 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Trusted by 1M+ Users</span>
            </div>
          </div>

          <div className="grid grid-cols-2 rounded-2xl bg-[#09140c]/90 border border-emerald-500/40 overflow-hidden mb-4 shadow-[0_0_24px_rgba(34,197,94,0.12)]">
            <div className="p-3.5 border-r border-emerald-500/25 flex flex-col justify-center">
              <span className="text-[11px] text-emerald-300/90 flex items-center gap-1 mb-0.5">
                <Zap className="w-3 h-3 text-emerald-400" /> Current Rate
              </span>
              <span className="text-lg sm:text-xl font-extrabold text-[#4ade80]">
                ₹{CONFIG.rateINR}{" "}
                <span className="text-xs font-semibold text-gray-300">/ USDT</span>
              </span>
            </div>

            <div className="p-3.5 flex flex-col items-center justify-center text-center">
              <span className="px-2 py-0.5 rounded bg-purple-600/30 border border-purple-400/40 text-[10px] font-bold text-purple-200 mb-1">
                UPI
              </span>
              <span className="text-[11px] text-gray-300 font-medium">Payment Mode</span>
              <span className="w-3 h-3 rounded-full border border-emerald-400/70 mt-1" />
            </div>
          </div>

          <div className="bg-[#071009]/95 neon-card rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-sm sm:text-base flex items-center gap-2 text-white">
                <ArrowLeftRight className="w-4 h-4 text-emerald-400" /> Sell USDT
              </h2>
              <span className="text-[11px] text-emerald-300/80 font-medium">
                Min {CONFIG.minSellUSDT} USDT
              </span>
            </div>

            <div className="mb-4">
              <label className="block text-xs text-gray-300 font-medium mb-1.5">
                Enter Amount (USDT)
              </label>
              <div className="flex items-center justify-between bg-[#0c160e] border border-emerald-500/25 focus-within:border-emerald-400 rounded-xl px-3.5 py-3 transition">
                <div className="flex items-center gap-2.5 flex-1">
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-black font-extrabold text-xs flex items-center justify-center shrink-0">
                    ₮
                  </span>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={usdtAmount}
                    onChange={(e) => setUsdtAmount(e.target.value)}
                    className="w-full bg-transparent text-white font-bold text-base outline-none"
                  />
                </div>
                <span className="text-xs font-semibold text-gray-400 ml-2">USDT</span>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-xs text-gray-300 font-medium mb-1.5">
                You Will Get
              </label>
              <div className="bg-[#0a140c] border border-emerald-500/35 rounded-xl py-3.5 px-4 text-center">
                <span className="text-2xl font-extrabold text-[#4ade80] tracking-tight">
                  {formattedINR}
                </span>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-xs text-gray-300 font-medium mb-1.5">
                Enter UPI ID
              </label>
              <div className="flex items-center gap-2.5 bg-[#0c160e] border border-emerald-500/25 focus-within:border-emerald-400 rounded-xl px-3 py-2.5 transition">
                <span className="px-2 py-1 rounded bg-indigo-600/35 border border-indigo-400/40 text-[10px] font-bold text-indigo-200 shrink-0">
                  UPI
                </span>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="name@upi"
                  className="w-full bg-transparent text-white text-sm font-medium outline-none"
                />
                <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
              </div>
              <p className="text-[11px] text-gray-400 mt-1.5">
                Fast Processing · Instant Credit to Your UPI
              </p>
            </div>

            {errorMsg && (
              <div className="mb-3 flex items-center gap-2 text-xs text-red-300 bg-red-950/60 border border-red-500/35 p-2.5 rounded-xl">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleSellNow}
              className="sell-btn w-full py-3.5 rounded-xl font-extrabold text-black text-sm flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.99] transition"
            >
              <ArrowLeftRight className="w-4 h-4" /> Sell Now
            </button>

            <p className="text-center text-[11px] text-gray-400 mt-3">
              Wallet confirmation for{" "}
              <strong className="text-white">
                {isValidUsdt ? numericUsdt.toFixed(2) : "0.00"} USDT
              </strong>
            </p>
          </div>

          <div className="grid grid-cols-4 gap-2 my-6 text-center text-[11px] text-gray-400">
            <div className="flex flex-col items-center gap-1">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>100% Safe &amp; Secure</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Zap className="w-4 h-4 text-orange-400" />
              <span>Instant Payment</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Headphones className="w-4 h-4 text-gray-300" />
              <span>24×7 Support</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Heart className="w-4 h-4 text-amber-400" />
              <span>Trusted Platform</span>
            </div>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400 pt-2 border-t border-white/10">
            <div className="flex items-center gap-2 font-semibold text-white">
              <span className="w-5 h-5 rounded bg-[#22c55e] text-black font-extrabold text-xs flex items-center justify-center">
                M
              </span>
              <span>Marco</span>
            </div>
            <span className="text-gray-500">Trade Smarter. Earn Better.</span>
            <span className="px-3 py-1 rounded-full bg-white/5 border border-white/15 text-gray-200 font-medium">
              marco.in
            </span>
          </footer>
        </div>
      </main>

      {modalOpen && (
        <div
          onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="modal-animate w-full max-w-[385px] rounded-[28px] overflow-hidden shadow-[0_25px_80px_rgba(0,0,0,0.85)] border border-white/10 bg-[#3396ff]">
            <div className="flex items-center justify-between px-5 py-3.5 text-white">
              <div className="flex items-center gap-2 font-bold text-[19px] tracking-tight">
                <img
                  src={CONFIG.wcIcon}
                  alt="WalletConnect"
                  className="w-7 h-7 rounded-lg bg-white object-contain p-0.5"
                />
                <span>WalletConnect</span>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-black/85 hover:bg-black flex items-center justify-center text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#0e1014] rounded-t-[26px] pt-4 pb-5 px-5">
              <div className="relative flex items-center justify-center mb-2">
                <h3 className="text-white font-bold text-[18px]">Connect your wallet</h3>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  title="Copy Deposit Address"
                  className="absolute right-0 text-[#3396ff] hover:text-blue-400 transition p-1"
                >
                  <Copy className="w-5 h-5" />
                </button>
              </div>

              <div className="text-center text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-full py-1 px-3 mb-3">
                Sell {isValidUsdt ? numericUsdt : 0} USDT → {formattedINR} ({upiId.trim() || "UPI"})
              </div>

              <div className="grid grid-cols-2 gap-1.5 bg-[#181b22] p-1 rounded-xl mb-4 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setActiveTab("qr")}
                  className={`py-1.5 rounded-lg transition ${
                    activeTab === "qr" ? "bg-[#3396ff] text-white" : "text-gray-400 hover:text-white"
                  }`}
                >
                  Scan QR
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("wallets")}
                  className={`py-1.5 rounded-lg transition ${
                    activeTab === "wallets" ? "bg-[#3396ff] text-white" : "text-gray-400 hover:text-white"
                  }`}
                >
                  All Wallets (12)
                </button>
              </div>

              {activeTab === "qr" ? (
                <div>
                  <div className="flex items-center justify-between text-xs mb-2.5 px-1">
                    <span className="flex items-center gap-1.5 text-[#3396ff] font-semibold">
                      <Smartphone className="w-3.5 h-3.5" /> Mobile
                    </span>
                    <span className="flex items-center gap-1.5 text-gray-400">
                      <ScanLine className="w-3.5 h-3.5" /> Scan with your wallet
                    </span>
                  </div>

                  <div className="bg-white rounded-[24px] p-4 flex items-center justify-center shadow-inner mb-4 relative">
                    <img
                      src={qrUrl}
                      alt="WalletConnect QR Code"
                      className="w-[220px] h-[220px] object-contain"
                    />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <img
                        src={CONFIG.wcIcon}
                        alt="WC"
                        className="w-11 h-11 rounded-2xl bg-white p-1.5 shadow-md border border-gray-100"
                      />
                    </div>
                  </div>

                  <div className="border-t border-white/10 pt-3">
                    <div className="flex items-center justify-between mb-2.5 px-1">
                      <span className="text-[#3396ff] text-xs font-semibold flex items-center gap-1.5">
                        <Monitor className="w-3.5 h-3.5" /> Desktop / Apps
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setQrNonce((n) => n + 1);
                          showToast("QR refreshed!");
                        }}
                        className="text-[11px] text-gray-400 hover:text-white flex items-center gap-1 transition"
                      >
                        <RefreshCw className="w-3 h-3" /> Refresh QR
                      </button>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center">
                      {REAL_WALLETS.slice(0, 3).map((wallet) => (
                        <button
                          key={wallet.name}
                          type="button"
                          onClick={() => handleWalletConnect(wallet)}
                          className="flex flex-col items-center gap-1.5 group p-2 rounded-2xl hover:bg-white/5 transition"
                        >
                          <WalletIcon wallet={wallet} />
                          <span className="text-[11px] font-medium text-gray-200 truncate w-full">
                            {wallet.short}
                          </span>
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => setActiveTab("wallets")}
                        className="flex flex-col items-center gap-1.5 group p-2 rounded-2xl hover:bg-white/5 transition"
                      >
                        <div className="w-[52px] h-[52px] rounded-[16px] bg-[#1e2128] border border-white/15 grid grid-cols-2 gap-1 p-2 shadow-lg group-hover:scale-105 transition">
                          <div className="rounded-sm bg-[#F0B90B]" />
                          <div className="rounded-sm bg-[#00F0FF]" />
                          <div className="rounded-sm bg-[#2980FE]" />
                          <div className="rounded-sm bg-[#AB9FF2]" />
                        </div>
                        <span className="text-[11px] font-medium text-gray-200 truncate w-full">
                          View All
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3 max-h-[340px] overflow-y-auto wallet-scroll pr-1 py-1 text-center">
                  {REAL_WALLETS.map((wallet) => (
                    <button
                      key={wallet.name}
                      type="button"
                      onClick={() => handleWalletConnect(wallet)}
                      className="flex flex-col items-center gap-1.5 group p-2 rounded-2xl hover:bg-white/5 transition"
                    >
                      <WalletIcon wallet={wallet} />
                      <span className="text-[11px] font-medium text-gray-200 truncate w-full">
                        {wallet.name}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2">
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
