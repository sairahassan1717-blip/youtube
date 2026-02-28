document.addEventListener("DOMContentLoaded", () => {
  // Tab Switching Logic
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");

  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      // Remove active classes
      tabBtns.forEach(b => b.classList.remove("active"));
      tabContents.forEach(c => c.classList.remove("active"));
      
      // Add background to clicked
      btn.classList.add("active");
      document.getElementById(btn.getAttribute("data-tab")).classList.add("active");
    });
  });

  // 1. SEO Generator & Trending Keywords
  const btnGenerateSeo = document.getElementById("btn-generate-seo");
  btnGenerateSeo.addEventListener("click", () => {
    const topic = document.getElementById("video-topic").value.trim() || "Educational Topic";
    
    // Viral title patterns for kids/edu
    const titles = [
      `Learn ${topic} (Fun & Easy!) 🌟`,
      `The BEST Way to Learn ${topic} 🚀`,
      `${topic} Explained for Kids! 🧠`,
      `Magic ${topic} Adventure! ✨`
    ];

    // Tags & Trending Kids Keywords
    const tags = `${topic.toLowerCase()}, learn ${topic.toLowerCase()}, educational videos for kids, fun learning, toddler learning, preschool, kindergarten, #${topic.replace(/\s+/g, '')} #kidslearning`;

    // Desctiption
    const desc = `Join us on a fun adventure to learn all about ${topic}! 🌟 In this educational video for kids, we make learning fun and easy.\n\nDon't forget to LIKE and SUBSCRIBE for more awesome videos! 👍\n\n#kidslearning #education #${topic.replace(/\s+/g, '')}`;

    document.getElementById("seo-titles").innerHTML = titles.map(t => `<li>${t}</li>`).join("");
    document.getElementById("seo-tags").innerText = tags;
    document.getElementById("seo-desc").value = desc;

    document.getElementById("seo-results").style.display = "block";
  });

  // 2. Thumbnail Helper
  const btnThumb = document.getElementById("btn-thumb-ideas");
  btnThumb.addEventListener("click", () => {
    const texts = [
      "WOW! 😲",
      "Look At This! ✨",
      "Secret Revealed! 🤫",
      "Can You Guess? 🤔"
    ];
    
    const colors = "High Contrast! Bright Yellow (#FFFF00) background with bold Red (#FF0000) or Blue (#0000FF) text.";
    const faces = "Exaggerated surprise 😲, huge smile 😀, or looking directly and pointing at the object 👉.";

    document.getElementById("thumb-text").innerHTML = texts.map(t => `<li>${t}</li>`).join("");
    document.getElementById("thumb-colors").innerText = colors;
    document.getElementById("thumb-faces").innerText = faces;
    
    document.getElementById("thumb-results").style.display = "block";
  });

  // 3. Competitor Analyzer
  const btnAnalyze = document.getElementById("btn-analyze");
  btnAnalyze.addEventListener("click", async () => {
    // Get the active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (tab && tab.url && tab.url.includes("youtube.com/watch")) {
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        function: getYouTubeTitle
      }, (results) => {
        if (results && results[0]) {
          const currentTitle = results[0].result;
          document.getElementById("current-title").innerText = currentTitle || "Could not read title.";
          
          if (currentTitle) {
            // Suggest improvements
            const improvements = [
              currentTitle + " FOR KIDS! 🌟",
              "FUN & EASY: " + currentTitle,
              currentTitle.toUpperCase() + " Explained! 🧠"
            ];
            document.getElementById("better-titles").innerHTML = improvements.map(t => `<li>${t}</li>`).join("");
            document.getElementById("analyze-results").style.display = "block";
          }
        }
      });
    } else {
      document.getElementById("current-title").innerText = "Please open a YouTube Video page.";
      document.getElementById("better-titles").innerHTML = "";
      document.getElementById("analyze-results").style.display = "block";
    }
  });

  // 5. Upload Checklist System (Dynamic Score)
  const checkboxes = document.querySelectorAll(".check-item");
  const scoreSpan = document.getElementById("seo-score");
  const scoreCircle = document.querySelector(".score-circle");

  // Load saved state
  chrome.storage.local.get(['checklistState'], (result) => {
    if (result.checklistState) {
      checkboxes.forEach((cb, i) => {
        cb.checked = result.checklistState[i] || false;
      });
      updateScore();
    }
  });

  const updateScore = () => {
    let checkedCount = 0;
    const stateArray = [];
    checkboxes.forEach(cb => {
      if (cb.checked) checkedCount++;
      stateArray.push(cb.checked);
    });

    const percentage = Math.round((checkedCount / checkboxes.length) * 100);
    scoreSpan.innerText = percentage;
    scoreCircle.style.background = `conic-gradient(var(--success) ${percentage}%, #eee ${percentage}%)`;

    // Save state
    chrome.storage.local.set({ checklistState: stateArray });
  };

  checkboxes.forEach(cb => cb.addEventListener("change", updateScore));
});

// This function runs in the context of the YouTube page
function getYouTubeTitle() {
  const titleEl = document.querySelector('h1.ytd-watch-metadata yt-formatted-string');
  return titleEl ? titleEl.innerText : document.title.replace(' - YouTube', '');
}
