(() => {
  const supabase = window.noctuneSupabase;
  const $ = (selector) => document.querySelector(selector);
  const form = $("#authForm");
  const status = $("#authStatus");
  const submit = $("#authSubmit");
  const modeButtons = document.querySelectorAll("[data-auth-mode]");
  if (!supabase || !form || !status || !submit) return;

  const destinationAfterAuth = () => {\n    const candidate = new URLSearchParams(window.location.search).get("next");\n    if (!candidate) return "command.html";\n    try {\n      const target = new URL(candidate, window.location.origin);\n      const base = new URL("../", window.location.href);\n      if (target.origin === window.location.origin && target.pathname.startsWith(base.pathname)) return target.href;\n    } catch {}\n    return "command.html";\n  };\n\n  let mode = "signin";
  const message = (text, error = false) => {
    status.textContent = text;
    status.dataset.state = error ? "error" : "info";
  };
  const setMode = (next) => {
    mode = next;
    $("#displayNameField").hidden = mode !== "signup";
    $("#authHeading").textContent = mode === "signup" ? "Create your account" : "Welcome back";
    submit.textContent = mode === "signup" ? "Create account" : "Sign in";
    modeButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.authMode === mode)));
    message(mode === "signup" ? "Join the NOCTUNE creator community." : "Sign in to open your workspace.");
  };
  modeButtons.forEach((button) => button.addEventListener("click", () => setMode(button.dataset.authMode)));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    submit.disabled = true;
    const email = $("#email").value.trim();
    const password = $("#password").value;
    try {
      if (mode === "signup") {
        const displayName = $("#displayName").value.trim() || "Creator";
        const { data, error } = await supabase.auth.signUp({
          email, password, options: {
            data: { display_name: displayName },
            emailRedirectTo: new URL("auth-confirmed.html", window.location.href).href
          }
        });
        if (error) throw error;
        if (data.session) window.location.assign(destinationAfterAuth());
        else message("Account created. Check your email for the confirmation link before signing in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.assign("command.html");
      }
    } catch (error) {
      message(error.message || "Authentication failed. Please try again.", true);
    } finally {
      submit.disabled = false;
    }
  });

  $("#forgotPassword").addEventListener("click", async () => {
    const email = $("#email").value.trim();
    if (!email) return message("Enter your email address first, then request a reset.", true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: new URL("reset-password.html", window.location.href).href
      });
      if (error) throw error;
      message("If the account exists, a password-reset email has been sent.");
    } catch (error) {
      message(error.message || "Could not send the reset email.", true);
    }
  });

  supabase.auth.getSession().then(({ data }) => {
    if (data.session) window.location.replace(destinationAfterAuth());
  });
  setMode(new URLSearchParams(window.location.search).get("mode") === "signup" ? "signup" : "signin");
})();
