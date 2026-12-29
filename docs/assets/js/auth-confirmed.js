(() => {
  const supabase = window.noctuneSupabase;
  const target = new URL("command.html", window.location.href);
  if (!supabase) return;
  supabase.auth.getSession().then(({ data }) => {
    const message = document.querySelector("#confirmMessage");
    if (data.session) {
      message.textContent = "Your email is confirmed. Your workspace is ready.";
      document.querySelector("#continueLink").href = target.href;
    } else {
      message.textContent = "If you have confirmed your email, return to sign in.";
      document.querySelector("#continueLink").href = "login.html";
      document.querySelector("#continueLink").textContent = "Go to sign in";
    }
  });
})();
