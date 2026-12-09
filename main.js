document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Navigation Toggle
  const menuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      const isHidden = mobileMenu.classList.toggle("hidden");
      mobileMenu.classList.toggle("flex", !isHidden);
      menuBtn.setAttribute("aria-expanded", String(!isHidden));
    });
  }

  // 2. Contact Form Handler (Web3Forms)
  const inquiryForm = document.getElementById("inquiry-form");
  const formStatus = document.getElementById("form-status");

  if (inquiryForm && formStatus) {
    inquiryForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (!inquiryForm.checkValidity()) {
        inquiryForm.reportValidity();
        return;
      }

      const formData = new FormData(inquiryForm);
      const accessKey = formData.get("access_key");

      if (!accessKey || accessKey === "24455a4d-5e08-4bcf-9118-f50ed530baf1") {
        formStatus.textContent =
          "Form setup incomplete: add your Web3Forms access key to contact.html.";
        formStatus.className =
          "rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800";
        return;
      }

      const submitBtn = inquiryForm.querySelector('button[type="submit"]');
      const originalBtnHTML = submitBtn.innerHTML;

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      formStatus.className = "hidden";

      try {
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(Object.fromEntries(formData.entries())),
        });

        const result = await response.json();

        if (response.ok && result.success) {
          formStatus.textContent =
            "Thank you! Your inquiry has been sent. We'll follow up within one business day.";
          formStatus.className =
            "rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm font-medium text-green-800";
          inquiryForm.reset();
        } else {
          throw new Error(result.message || "Submission failed.");
        }
      } catch (error) {
        formStatus.textContent =
          "Something went wrong sending your inquiry. Please try again or call us directly at (816) 525-5996.";
        formStatus.className =
          "rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800";
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHTML;
      }
    });
  }
});