/*
 * Portfolio JSON renderer
 * Edit portfolio-data.json to update the public portfolio.
 * Serve this folder through HTTP/HTTPS (not file://) so fetch() can load JSON.
 */
(() => {
  "use strict";

  let portfolioData = null;

  const esc = (value = "") =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (ch) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[ch],
    );

  const safeUrl = (value = "") => {
    const url = String(value || "").trim();
    if (/^(javascript|data|vbscript):/i.test(url)) return "#";
    return esc(url);
  };

  const list = (value) => (Array.isArray(value) ? value : []);
  const icon = (value) => `<i class="${esc(value || "fas fa-circle")}"></i>`;
  const sectionHeader = (tag, title, subtitle) => `
        <div class="section-header" data-aos="fade-up">
            <span class="section-tag">${esc(tag)}</span>
            <h2 class="section-title">${esc(title)}</h2>
            <p class="section-subtitle">${esc(subtitle)}</p>
        </div>`;

  function setText(selector, value) {
    const node = document.querySelector(selector);
    if (node && value !== undefined && value !== null) node.textContent = value;
  }

  function setHtml(selector, value) {
    const node = document.querySelector(selector);
    if (node && value !== undefined && value !== null) node.innerHTML = value;
  }

  function renderMeta(d) {
    const m = d.meta || {};
    if (m.title) document.title = m.title;
    const metaValues = {
      description: m.description,
      keywords: m.keywords,
      author: m.author,
    };
    Object.entries(metaValues).forEach(([name, content]) => {
      if (!content) return;
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.name = name;
        document.head.appendChild(el);
      }
      el.content = content;
    });
    const og = {
      "og:title": m.title,
      "og:description": m.description,
      "og:url": m.siteUrl,
      "og:image": m.ogImage,
    };
    Object.entries(og).forEach(([property, content]) => {
      if (!content) return;
      let el = document.querySelector(`meta[property="${property}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("property", property);
        document.head.appendChild(el);
      }
      el.content = content;
    });
  }

  function renderProfile(d) {
    const p = d.profile || {};
    document.querySelectorAll("[data-profile-image]").forEach((img) => {
      if (p.photo) img.src = safeUrl(p.photo);
      img.alt = p.name || "Profile photo";
    });
    document
      .querySelectorAll(".profile-name, .mobile-logo span")
      .forEach((el) => {
        el.textContent = p.name || "";
      });
    setText(".profile-title", p.title || "");
    const socials = list(p.socialLinks);
    setHtml(
      ".profile-social",
      socials
        .map(
          (s) => `
            <a href="${safeUrl(s.url)}" target="_blank" rel="noopener noreferrer"
               class="social-link" title="${esc(s.platform)}">${icon(s.icon)}</a>`,
        )
        .join(""),
    );
    const navHeader = document.querySelector(".mobile-nav-header");
    if (navHeader) {
      const avatar = navHeader.querySelector(".mobile-nav-avatar");
      const name = navHeader.querySelector("h3");
      const title = navHeader.querySelector("p");
      if (avatar && p.photo) avatar.src = safeUrl(p.photo);
      if (name) name.textContent = p.name || "";
      if (title) title.textContent = p.title || "";
    }
  }

  function renderNavigation(d) {
    const nav = list(d.navigation);
    const markup = nav
      .map(
        (item, i) => `
            <li><a href="${safeUrl(item.href)}" class="nav-link ${i === 0 ? "active" : ""}"
                ${item.external ? 'target="_blank" rel="noopener noreferrer"' : ""}>
                ${icon(item.icon)} ${esc(item.label)}</a></li>`,
      )
      .join("");
    setHtml(".nav-menu ul", markup);

    const mobile = document.querySelector(".mobile-nav-menu");
    if (mobile) {
      const links = nav
        .map(
          (item) => `
                <a href="${safeUrl(item.href)}" ${item.external ? 'target="_blank" rel="noopener noreferrer"' : ""}
                   ${!item.external ? 'onclick="closeMobileNav()"' : ""}>
                   ${icon(item.icon)} ${esc(item.label)}</a>`,
        )
        .join("");
      const social = list(d.profile?.socialLinks);
      mobile.innerHTML =
        links +
        (social.length
          ? `
                <div class="mobile-nav-social">${social
                  .map(
                    (s) => `
                    <a href="${safeUrl(s.url)}" target="_blank" rel="noopener noreferrer"
                       title="${esc(s.platform)}">${icon(s.icon)}</a>`,
                  )
                  .join("")}</div>`
          : "");
    }
  }

  function renderHero(d) {
    const h = d.hero || {};
    if (h.badge)
      setHtml(
        ".hero-badge",
        `${icon(h.badge.icon)}<span>${esc(h.badge.text)}</span>`,
      );
    if (h.name || h.greeting) {
      setHtml(
        ".hero-title",
        `${esc(h.greeting || "")} <span class="highlight">${esc(h.name || d.profile?.name || "")}</span><div class="title-underline"></div>`,
      );
    }
    setHtml(".hero-description", h.description || "");
    setHtml(
      ".hero-stats",
      list(h.stats)
        .map(
          (s, i) => `
            <div class="stat-item" data-aos="zoom-in" data-aos-delay="${400 + i * 100}">
                <div class="stat-icon">${icon(s.icon)}</div>
                <div class="stat-content"><div class="stat-number">${esc(s.value)}</div>
                <div class="stat-label">${esc(s.label)}</div></div>
            </div>`,
        )
        .join(""),
    );
    setHtml(
      ".hero-buttons",
      list(h.buttons)
        .map(
          (b) => `
            <a href="${safeUrl(b.href)}" class="btn btn-${esc(b.style || "primary")}">
                ${icon(b.icon)}<span>${esc(b.text)}</span></a>`,
        )
        .join(""),
    );
    setHtml(
      ".hero-specialties",
      list(h.specialties)
        .map((s) => `<span class="specialty-tag">${esc(s)}</span>`)
        .join(""),
    );
    setHtml(
      ".floating-elements",
      list(h.floatingIcons)
        .map(
          (v, i) => `
            <div class="floating-item" style="--delay:${i}s">${icon(v)}</div>`,
        )
        .join(""),
    );
    window.customTypingPhrases = list(h.typingPhrases);
    const typing = document.getElementById("typing-text");
    if (typing && window.customTypingPhrases.length)
      typing.textContent = window.customTypingPhrases[0];
  }

  function renderAbout(d) {
    const a = d.about || {};
    const header = document.querySelector("#about .section-header");
    if (header) {
      setText("#about .section-tag", a.sectionTag);
      setText("#about .section-title", a.title);
      setText("#about .section-subtitle", a.subtitle);
    }
    if (a.story) {
      setHtml(
        ".story-header",
        `<div class="story-icon">${icon(a.story.icon)}</div>
                <div class="story-title"><h3>${esc(a.story.title)}</h3><span>${esc(a.story.subtitle)}</span></div>`,
      );
      setHtml(
        ".story-content",
        list(a.story.paragraphs)
          .map((p) => `<p>${esc(p)}</p>`)
          .join(""),
      );
    }
    setHtml(
      ".expertise-cards",
      list(a.expertiseCards)
        .map(
          (c, i) => `
            <div class="expertise-card" data-aos="zoom-in" data-aos-delay="${(i + 1) * 100}">
                <div class="expertise-icon">${icon(c.icon)}</div><h4>${esc(c.title)}</h4><p>${esc(c.description)}</p>
            </div>`,
        )
        .join(""),
    );
    const skills = a.skills || {};
    setHtml(
      ".skills-header",
      `<h3>${esc(skills.title)}</h3><p>${esc(skills.subtitle)}</p>`,
    );
    const category = document.querySelector(".skill-category");
    if (category) {
      const heading = category.querySelector("h4");
      if (heading) heading.textContent = "Programming & Development";
      const target = category.querySelector(".skills-list");
      if (target)
        target.innerHTML = list(skills.programmingLanguages)
          .map(
            (s) => `
                <div class="skill-item"><div class="skill-info"><span class="skill-name">${esc(s.name)}</span>
                <span class="skill-level">${esc(s.level)}</span></div><div class="skill-bar">
                <div class="skill-progress" style="width:${Math.max(0, Math.min(100, Number(s.percentage) || 0))}%"></div></div></div>`,
          )
          .join("");
    }
    const tags = document.querySelectorAll(".skill-tags-section");
    const groups = [
      ["Visualization & Tools", skills.visualizationTools],
      ["Databases", skills.databases],
      ["Libraries & Frameworks", skills.libraries],
    ];
    groups.forEach(([heading, values], i) => {
      const section = tags[i];
      if (!section) return;
      const h = section.querySelector("h4");
      const target = section.querySelector(".skill-tags");
      if (h) h.textContent = heading;
      if (target)
        target.innerHTML = list(values)
          .map((v) => `<span class="skill-tag">${esc(v)}</span>`)
          .join("");
    });
  }

  function renderExperience(d) {
    const heading = d.experienceSection || {};
    setText("#experience .section-tag", heading.sectionTag || "Career");
    setText("#experience .section-title", heading.title || "Experience");
    setText("#experience .section-subtitle", heading.subtitle || "");
    const timeline = document.querySelector(".timeline");
    if (!timeline) return;
    timeline.innerHTML = list(d.experiences)
      .map(
        (e, i) => `
            <div class="timeline-item" data-aos="fade-up" data-aos-delay="${i * 100}">
                <div class="timeline-icon">${esc(e.logo || "💼")}</div>
                <div class="timeline-content"><div class="timeline-header"><div>
                    <h3>${esc(e.position)}</h3><p class="timeline-company">${esc(e.company)}</p>
                    </div><span class="timeline-period">${esc(e.period)}</span></div>
                    <p class="portfolio-muted">${esc([e.location, e.type].filter(Boolean).join(" · "))}</p>
                    <div class="timeline-description"><p>${esc(e.description)}</p>
                    <ul>${list(e.achievements)
                      .map((x) => `<li>${esc(x)}</li>`)
                      .join("")}</ul></div>
                    <div class="experience-technologies">${list(e.technologies)
                      .map((t) => `<span class="tech-tag">${esc(t)}</span>`)
                      .join("")}</div>
                </div>
            </div>`,
      )
      .join("");
  }

  function renderProjects(d) {
    const p = d.projects || {};
    setText("#projects .section-tag", p.sectionTag);
    setText("#projects .section-title", p.title);
    setText("#projects .section-subtitle", p.subtitle);
    document.querySelector(".projects-cta")?.remove();
    const grid = document.querySelector(".projects-grid");
    if (!grid) return;
    grid.innerHTML = list(p.items)
      .map(
        (project, i) => `
            <article class="project-card" data-project-id="${esc(project.id || `project-${i + 1}`)}" data-aos="fade-up" data-aos-delay="${i * 100}">
                <div class="project-header"><div class="project-icon">${project.image && String(project.image).startsWith("fa-") ? icon(`fas ${project.image}`) : esc(project.image || "💻")}</div>
                <span class="project-category">${esc(project.category)}</span></div>
                <h3>${esc(project.title)}</h3><p>${esc(project.description)}</p>
                <div class="project-highlights">${list(project.highlights)
                  .map(
                    (x) =>
                      `<div class="highlight-item">${icon("fas fa-check-circle")}<span>${esc(x)}</span></div>`,
                  )
                  .join("")}</div>
                <div class="project-technologies">${list(project.technologies)
                  .map((x) => `<span class="tech-badge">${esc(x)}</span>`)
                  .join("")}</div>
                <div class="project-links">${list(project.links)
                  .map(
                    (x) =>
                      `<a class="project-link" href="${safeUrl(x.url)}" target="_blank" rel="noopener noreferrer">${icon(x.icon)}<span>${esc(x.text)}</span></a>`,
                  )
                  .join("")}</div>
            </article>`,
      )
      .join("");
  }

  function insertSection(id, content, before = "resume") {
    let section = document.getElementById(id);
    if (!section) {
      section = document.createElement("section");
      section.id = id;
      section.className = `portfolio-extra-section ${id}-section`;
      const anchor = document.getElementById(before);
      if (anchor?.parentNode) anchor.parentNode.insertBefore(section, anchor);
      else document.querySelector("main")?.appendChild(section);
    }
    section.innerHTML = `<div class="container">${content}</div>`;
    return section;
  }

  function renderEducation(d) {
    const items = list(d.education);
    if (!items.length) {
      document.getElementById("education")?.remove();
      return;
    }
    insertSection(
      "education",
      `${sectionHeader("Academic background", "Education", "My academic qualifications and learning journey")}
            <div class="portfolio-card-grid">${items
              .map(
                (e) => `
                <article class="portfolio-info-card"><div class="portfolio-card-icon">${icon("fas fa-graduation-cap")}</div>
                <h3>${esc(e.degree)}</h3><h4>${esc(e.institution)}</h4>
                <p>${esc(e.field)}${e.period ? ` · ${esc(e.period)}` : ""}</p>
                ${e.location ? `<p class="portfolio-muted">${esc(e.location)}</p>` : ""}
                ${e.grade ? `<p><strong>Grade:</strong> ${esc(e.grade)}</p>` : ""}
                ${e.description ? `<p>${esc(e.description)}</p>` : ""}</article>`,
              )
              .join("")}</div>`,
    );
  }

  function renderCertifications(d) {
    const items = list(d.certifications);
    if (!items.length) {
      document.getElementById("certifications")?.remove();
      return;
    }
    insertSection(
      "certifications",
      `${sectionHeader("Credentials", "Certifications", "Professional certifications and credentials")}
            <div class="portfolio-card-grid">${items
              .map(
                (c) => `
                <article class="portfolio-info-card"><div class="portfolio-card-icon">${icon("fas fa-certificate")}</div>
                <h3>${esc(c.name)}</h3><h4>${esc(c.issuer)}</h4><p>${esc(c.date)}</p>
                ${c.credentialId ? `<p class="portfolio-muted">Credential ID: ${esc(c.credentialId)}</p>` : ""}
                ${c.credentialUrl ? `<a class="portfolio-text-link" href="${safeUrl(c.credentialUrl)}" target="_blank" rel="noopener noreferrer">View credential ${icon("fas fa-arrow-up-right-from-square")}</a>` : ""}</article>`,
              )
              .join("")}</div>`,
    );
  }

  function renderPublications(d) {
    const items = list(d.publications);
    if (!items.length) {
      document.getElementById("publications")?.remove();
      return;
    }
    insertSection(
      "publications",
      `${sectionHeader("Writing & sharing", "Publications", "Articles, papers, and other published work")}
            <div class="portfolio-card-grid">${items
              .map(
                (p) => `
                <article class="portfolio-info-card"><div class="portfolio-card-icon">${icon("fas fa-newspaper")}</div>
                <h3>${esc(p.title)}</h3><h4>${esc(p.publisher)}</h4><p>${esc(p.date)}</p>
                <p>${esc(p.description)}</p>${p.url ? `<a class="portfolio-text-link" href="${safeUrl(p.url)}" target="_blank" rel="noopener noreferrer">Read publication ${icon("fas fa-arrow-up-right-from-square")}</a>` : ""}</article>`,
              )
              .join("")}</div>`,
    );
  }

  function renderTestimonials(d) {
    const items = list(d.testimonials);
    if (!items.length) {
      document.getElementById("testimonials")?.remove();
      return;
    }
    insertSection(
      "testimonials",
      `${sectionHeader("Recommendations", "Testimonials", "What colleagues and collaborators say")}
            <div class="portfolio-card-grid">${items
              .map(
                (t) => `
                <article class="portfolio-info-card testimonial-card">
                ${t.photo ? `<img class="testimonial-photo" src="${safeUrl(t.photo)}" alt="${esc(t.name)}">` : ""}
                <blockquote>“${esc(t.quote)}”</blockquote><h3>${esc(t.name)}</h3>
                <p>${esc([t.role, t.organization].filter(Boolean).join(" · "))}</p></article>`,
              )
              .join("")}</div>`,
    );
  }

  function renderLanguagesInterests(d) {
    const languages = list(d.languages),
      interests = list(d.interests);
    if (!languages.length && !interests.length) {
      document.getElementById("additional-info")?.remove();
      return;
    }
    const content = `${sectionHeader("Beyond the work", "Additional Information", "Languages and interests")}
            <div class="portfolio-card-grid">
            ${
              languages.length
                ? `<article class="portfolio-info-card"><h3>${icon("fas fa-language")} Languages</h3>
                ${languages.map((l) => `<p class="portfolio-chip-line"><strong>${esc(l.name)}</strong><span>${esc(l.proficiency)}</span></p>`).join("")}</article>`
                : ""
            }
            ${
              interests.length
                ? `<article class="portfolio-info-card"><h3>${icon("fas fa-heart")} Interests</h3>
                <div class="portfolio-chip-list">${interests.map((x) => `<span>${esc(x)}</span>`).join("")}</div></article>`
                : ""
            }
            </div>`;
    insertSection("additional-info", content);
  }

  function renderResume(d) {
    const r = d.resume || {};
    const section = document.getElementById("resume");
    if (!section) return;
    if (r.enabled === false) {
      section.hidden = true;
      return;
    }
    section.hidden = false;
    setText("#resume .section-tag", "Professional Background");
    setText("#resume .section-title", "Resume & CV");
    setText(
      "#resume .section-subtitle",
      r.description || "Download my current resume.",
    );
    const viewer = document.getElementById("resumeViewer");
    if (!viewer || !r.file) return; // leave the existing viewer untouched
    const frame = document.querySelector("#resumePreview iframe");
    if (frame) frame.src = encodeURI(r.file); // encodes spaces in the filename
  }

  function renderContact(d) {
    const c = d.contact || {};
    setText("#contact .section-tag", c.sectionTag);
    setText("#contact .section-title", c.title);
    setText("#contact .section-subtitle", c.subtitle);
    setHtml(
      ".contact-methods",
      list(c.methods)
        .map(
          (m) => `
            <div class="contact-method" data-aos="fade-up"><div class="method-icon">${icon(m.icon)}</div>
            <div class="method-info"><h4>${esc(m.title)}</h4>
            ${m.link ? `<a href="${safeUrl(m.link)}">${esc(m.value)}</a>` : `<p>${esc(m.value)}</p>`}</div></div>`,
        )
        .join(""),
    );
    const services = document.querySelector(".services-grid");
    if (services)
      services.innerHTML = list(c.services)
        .map(
          (s, i) => `
            <div class="service-item" data-aos="zoom-in" data-aos-delay="${i * 100}">${icon(s.icon)}<span>${esc(s.name)}</span></div>`,
        )
        .join("");
  }

  function renderFooter(d) {
    const f = d.footer || {};
    if (f.avatar?.enabled)
      setHtml(
        ".footer-avatar",
        `
            <img src="${safeUrl(f.avatar.image || d.profile?.photo || "")}" alt="${esc(f.avatar.name || d.profile?.name || "")}" data-profile-image>
            <div><h3>${esc(f.avatar.name || "")}</h3><p>${esc(f.avatar.title || "")}</p></div>`,
      );
    if (f.description?.enabled)
      setText(".footer-description p", f.description.text);
    setHtml(
      ".footer-links",
      list(f.sections)
        .map(
          (s) => `
            <div class="footer-column"><h3>${esc(s.title)}</h3><ul>${list(
              s.links,
            )
              .map(
                (l) =>
                  `<li><a href="${safeUrl(l.url)}">${esc(l.text)}</a></li>`,
              )
              .join("")}</ul></div>`,
        )
        .join(""),
    );
    if (f.social?.enabled)
      setHtml(
        ".footer-social",
        `<h3>${esc(f.social.title)}</h3><div class="social-links">
            ${list(f.social.links)
              .map(
                (s) =>
                  `<a href="${safeUrl(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.platform)}">${icon(s.icon)}</a>`,
              )
              .join("")}</div>`,
      );
    if (f.copyright?.enabled)
      setHtml(
        ".footer-copyright p",
        `© ${esc(f.copyright.year)} ${esc(f.copyright.text)}
            ${f.copyright.madeWith ? ` | ${esc(f.copyright.madeWith)} ${icon(f.copyright.madeWithIcon)} ${esc(f.copyright.madeWithText)}` : ""}`,
      );
  }

  async function loadPortfolioData() {
    const response = await fetch(`portfolio-data.json?v=${Date.now()}`, {
      cache: "no-store",
    });
    if (!response.ok)
      throw new Error(
        `Could not load portfolio-data.json (${response.status})`,
      );
    return response.json();
  }

  async function initializePortfolio() {
    try {
      portfolioData = await loadPortfolioData();
      window.portfolioData = portfolioData;

      const loadingText = document.querySelector(".loading-text");
      if (loadingText && portfolioData.settings?.loadingScreen?.text) {
        loadingText.textContent = portfolioData.settings.loadingScreen.text;
      }

      renderMeta(portfolioData);
      renderProfile(portfolioData);
      renderNavigation(portfolioData);
      renderHero(portfolioData);
      renderAbout(portfolioData);
      renderExperience(portfolioData);
      renderProjects(portfolioData);
      renderEducation(portfolioData);
      renderCertifications(portfolioData);
      renderPublications(portfolioData);
      renderTestimonials(portfolioData);
      renderLanguagesInterests(portfolioData);
      renderResume(portfolioData);
      renderContact(portfolioData);
      renderFooter(portfolioData);

      if (typeof AOS !== "undefined") AOS.refresh();
      if (typeof window.initTypingEffect === "function")
        window.initTypingEffect();
      document.dispatchEvent(
        new CustomEvent("portfolio:loaded", { detail: portfolioData }),
      );
      document.body.classList.add("portfolio-ready");
      console.info("Portfolio rendered from portfolio-data.json");
    } catch (error) {
      console.error("Portfolio JSON loading failed:", error);
      const hero = document.querySelector(".hero-right");
      if (hero) {
        const warning = document.createElement("p");
        warning.className = "portfolio-load-error";
        warning.textContent =
          "Portfolio data could not be loaded. Check that portfolio-data.json is beside index.html and that the site is being served over HTTP/HTTPS.";
        hero.prepend(warning);
      }
      const loader = document.getElementById("portfolio-loader");

      if (loader) {
        loader.innerHTML = `
            <p>Unable to load portfolio.</p>
            <p>Please refresh the page.</p>
        `;
      }
    }
  }

  window.initializePortfolio = initializePortfolio;
  window.getPortfolioData = () => portfolioData;
  document.addEventListener("DOMContentLoaded", initializePortfolio, {
    once: true,
  });
})();

document.addEventListener("DOMContentLoaded", () => {
  const contactForm = document.getElementById("contactForm");

  if (!contactForm) return;

  contactForm.addEventListener("submit", function (e) {
    e.preventDefault();

    // Get form values
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const company = document.getElementById("company").value.trim();
    const subjectSelect = document.getElementById("subject");

    const subject = subjectSelect.options[subjectSelect.selectedIndex].text;

    const message = document.getElementById("message").value.trim();

    // Your Gmail address
    const recipient = "d.manoj628633@gmail.com";

    // Prepare email content
    const emailSubject = `Portfolio Contact: ${subject}`;

    const emailBody = `
Hello,

You have received a new message through your portfolio website.

Name: ${name}
Email: ${email}
Company: ${company || "Not provided"}
Subject: ${subject}

Message:
${message}

Regards,
${name}
        `;

    // Open Gmail compose window
    const gmailURL =
      `https://mail.google.com/mail/?view=cm&fs=1` +
      `&to=${encodeURIComponent(recipient)}` +
      `&su=${encodeURIComponent(emailSubject)}` +
      `&body=${encodeURIComponent(emailBody)}`;

    window.open(gmailURL, "_blank");
  });
});
