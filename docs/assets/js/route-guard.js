(() => {
  const supabase = window.noctuneSupabase;
  const loginUrl = new URL("login.html", window.location.href);
  if (!supabase) {
    window.location.replace(loginUrl.href);
    return;
  }
  supabase.auth.getSession().then(({ data, error }) => {
    if (error || !data.session) {
      const returnTo = new URL(window.location.href);
      loginUrl.searchParams.set("next", returnTo.href);
      window.location.replace(loginUrl.href);
      return;
    }
    document.documentElement.classList.add("auth-ready");
    const email = data.session.user?.email || "Creator";
    const label = document.querySelector("[data-auth-user]");
    if (label) label.textContent = email;
  });
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT" || !session) window.location.replace(loginUrl.href);
  });
})();
