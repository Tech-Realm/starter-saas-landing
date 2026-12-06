/* Pure logic (no DOM): pricing toggle maths and sign-up validation. Tested with `node --test`. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.PWLogic = factory();
})(typeof self !== "undefined" ? self : this, function () {
  var round2 = function (n) { return Math.round(n * 100) / 100; };

  function formatMoney(n, currency) {
    var v = round2(n);
    return (currency || "$") + (v % 1 === 0 ? String(v) : v.toFixed(2));
  }

  /* Price shown on a plan card for "monthly" or "yearly". */
  function priceFor(plan, cycle, currency) {
    var yearly = cycle === "yearly";
    var total = yearly ? plan.yearly : plan.monthly;
    if (!total) return { free: true, amount: 0, label: "Free", per: "", billed: "No card needed" };
    var perMonth = yearly ? total / 12 : total;
    return {
      free: false,
      amount: round2(perMonth),
      label: formatMoney(perMonth, currency),
      per: "/ month",
      billed: yearly ? formatMoney(total, currency) + " billed yearly" : "Billed monthly",
    };
  }

  /* Percent saved by paying yearly, rounded. 0 when free or no saving. */
  function savingsPct(plan) {
    if (!plan.monthly) return 0;
    var full = plan.monthly * 12;
    return Math.max(0, Math.round((1 - plan.yearly / full) * 100));
  }

  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* Validate the waitlist form. Returns { ok, errors, payload }. */
  function validateSignup(values, sizes) {
    var errors = {};
    var email = String((values && values.email) || "").trim();
    var size = String((values && values.size) || "");
    if (!email) errors.email = "Enter your email address.";
    else if (email.length > 254 || !EMAIL.test(email)) errors.email = "That does not look like an email address. Check for a missing @ or domain.";
    if (!size) errors.size = "Choose how many kitchens you run.";
    else if (sizes && sizes.indexOf(size) === -1) errors.size = "Choose one of the listed options.";
    var ok = Object.keys(errors).length === 0;
    return {
      ok: ok,
      errors: errors,
      payload: ok ? { email: email.toLowerCase(), kitchens: size, source: "landing-waitlist" } : null,
    };
  }

  return { priceFor: priceFor, savingsPct: savingsPct, validateSignup: validateSignup, formatMoney: formatMoney };
});
