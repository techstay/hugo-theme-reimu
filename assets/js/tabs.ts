(() => {
  const updateIndicator = (activeTab: HTMLElement, navTabs: HTMLElement) => {
    const indicator = navTabs.querySelector<HTMLElement>(".tab-indicator");
    if (!indicator) return;
    const activeRect = activeTab.getBoundingClientRect();
    const navRect = navTabs.getBoundingClientRect();
    indicator.style.left = `${activeRect.left - navRect.left}px`;
    indicator.style.width = `${activeRect.width}px`;
  };

  _$$(".nav-tabs li.tab a").forEach((tab) => {
    tab.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const targetToken = Array.from(tab.classList).find((cls) =>
        cls.startsWith("#"),
      );
      const targetId =
        tab.getAttribute("data-tab") ||
        (targetToken ? targetToken.slice(1) : "");
      const tabsContainer = tab.closest<HTMLElement>(".tabs");
      if (!tabsContainer || !targetId) return;
      const tabContent = tabsContainer.querySelector<HTMLElement>(".tab-content");
      const targetPane = document.getElementById(targetId);
      const navTabs = tabsContainer.querySelector<HTMLElement>(".nav-tabs");
      if (!tabContent || !targetPane || !navTabs) return;

      tabContent
        .querySelectorAll(".tab-pane")
        .forEach((pane) => pane.classList.remove("active"));
      targetPane.classList.add("active");

      navTabs
        .querySelectorAll("li.tab")
        .forEach((li) => li.classList.remove("active"));
      const parentLi = tab.parentElement;
      if (parentLi) {
        parentLi.classList.add("active");
        updateIndicator(parentLi, navTabs);
      }
    });
  });

  _$$(".tabs").forEach((container) => {
    const navTabs = container.querySelector<HTMLElement>(".nav-tabs");
    const activeTab = navTabs?.querySelector<HTMLElement>("li.tab.active");
    if (navTabs && activeTab) {
      updateIndicator(activeTab, navTabs);
    }
  });
})();
