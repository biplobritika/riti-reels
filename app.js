// Riti Reels demo. Monetag ad integration will be added after you provide your Ad Zone ID.
const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  try { tg.setHeaderColor("#090909"); tg.setBackgroundColor("#090909"); } catch (_) {}
}

const demoVideos = [
  {title:"Welcome to Riti Reels", caption:"Demo video 1 · Replace this video with your own licensed Reel.", url:"https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"},
  {title:"Short video feed", caption:"Demo video 2 · Swipe up to watch the next video.", url:"https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4"},
  {title:"Keep watching", caption:"Demo video 3 · An ad demo appears after this Reel ends.", url:"https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4"},
  {title:"You're back!", caption:"Demo video 4 · The next Reel starts after the ad screen.", url:"https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4"},
  {title:"More Reels", caption:"Demo video 5 · Add your own videos before publishing.", url:"https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4"},
  {title:"Enjoy the feed", caption:"Demo video 6 · Ad timing after the first three is a placeholder.", url:"https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"}
];

const feed = document.getElementById("feed");
const adScreen = document.getElementById("adScreen");
const continueBtn = document.getElementById("continueBtn");
const toast = document.getElementById("toast");
let muted = true;
let adPending = false;
let lastAdAfterIndex = 2;
let currentIndex = 0;

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 1600);
}

function createReel(item, index) {
  const section = document.createElement("section");
  section.className = "reel";
  section.dataset.index = index;
  section.innerHTML = `
    <video playsinline webkit-playsinline loop muted preload="metadata" poster="">
      <source src="${item.url}" type="video/mp4">
    </video>
    <div class="progress">REEL ${index + 1}</div>
    <button class="mute" aria-label="Toggle sound">🔇 Sound off</button>
    <div class="reel-info"><h3>${item.title}</h3><p>${item.caption}</p></div>
    <div class="actions">
      <div class="action-wrap"><button class="action like" aria-label="Like">♡</button><span>Like</span></div>
      <div class="action-wrap"><button class="action share" aria-label="Share">↗</button><span>Share</span></div>
    </div>`;
  const video = section.querySelector("video");
  const muteBtn = section.querySelector(".mute");
  muteBtn.addEventListener("click", () => {
    muted = !muted;
    document.querySelectorAll(".reel video").forEach(v => v.muted = muted);
    muteBtn.textContent = muted ? "🔇 Sound off" : "🔊 Sound on";
  });
  section.querySelector(".like").addEventListener("click", e => {
    e.currentTarget.textContent = e.currentTarget.textContent === "♡" ? "♥" : "♡";
  });
  section.querySelector(".share").addEventListener("click", async () => {
    const shareData = {title:"Riti Reels", text:item.title, url:location.href};
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (tg?.switchInlineQuery) tg.switchInlineQuery(item.title);
      else showToast("Share is not available in this browser.");
    } catch (_) {}
  });
  video.addEventListener("ended", () => {
    // First ad is requested only after the third Reel finishes.
    if (index === 2 && lastAdAfterIndex === 2 && !adPending) {
      adPending = true;
      showDemoAd();
    }
  });
  return section;
}

function showDemoAd() {
  adScreen.classList.remove("hidden");
  document.querySelectorAll(".reel video").forEach(v => v.pause());
}
continueBtn.addEventListener("click", () => {
  adScreen.classList.add("hidden");
  adPending = false;
  const next = document.querySelector('.reel[data-index="3"]');
  if (next) {
    next.scrollIntoView({behavior:"smooth"});
    const v = next.querySelector("video");
    v.muted = muted;
    v.play().catch(() => {});
  }
});

demoVideos.forEach((item, i) => feed.appendChild(createReel(item, i)));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    const video = entry.target.querySelector("video");
    if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
      currentIndex = Number(entry.target.dataset.index);
      if (!adPending) video.play().catch(() => {});
    } else video.pause();
  });
}, {threshold:[0.65]});
document.querySelectorAll(".reel").forEach(reel => observer.observe(reel));

// If the user scrolls past the third Reel without watching it to completion,
// do not trigger an ad: the requirement is after the third Reel ends.
