document.addEventListener('DOMContentLoaded', () => {
  const WHATSAPP_NUMBER = '556185929477';

  const yearNode = document.querySelector('[data-year]');
  if (yearNode) {
    yearNode.textContent = new Date().getFullYear();
  }

  /* Mobile navigation */
  const menuToggle = document.querySelector('.nav-toggle');
  const mainNav = document.querySelector('.main-nav');

  if (menuToggle instanceof HTMLButtonElement && mainNav instanceof HTMLElement) {
    const setMenuOpen = (isOpen) => {
      mainNav.classList.toggle('is-open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
      const label = menuToggle.querySelector('.nav-toggle-label');
      if (label) label.textContent = isOpen ? 'Fechar' : 'Menu';
    };

    menuToggle.addEventListener('click', () => {
      setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
    });

    mainNav.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.closest('a')) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820) {
        setMenuOpen(false);
      }
    });
  }

  /* Current section in the main navigation */
  const navLinks = Array.from(document.querySelectorAll('.main-nav a[href^="#"]'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter((section) => section instanceof HTMLElement);

  if (sections.length && 'IntersectionObserver' in window) {
    const setCurrent = (id) => {
      navLinks.forEach((link) => {
        if (link.getAttribute('href') === `#${id}`) {
          link.setAttribute('aria-current', 'true');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setCurrent(entry.target.id);
          }
        });
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
  }

  /* Partner company tabs */
  const companyTabs = Array.from(document.querySelectorAll('.company-tab'));
  const companyPanels = Array.from(document.querySelectorAll('.company-panel'));

  const activateCompanyTab = (selectedTab) => {
    if (!(selectedTab instanceof HTMLButtonElement)) return;

    companyTabs.forEach((tab) => {
      const isSelected = tab === selectedTab;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
    });

    companyPanels.forEach((panel) => {
      const isSelected = panel.id === selectedTab.getAttribute('aria-controls');
      panel.hidden = !isSelected;
    });
  };

  companyTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateCompanyTab(tab));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;

      event.preventDefault();
      let nextIndex = index;

      if (event.key === 'ArrowRight') nextIndex = (index + 1) % companyTabs.length;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + companyTabs.length) % companyTabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = companyTabs.length - 1;

      const nextTab = companyTabs[nextIndex];
      activateCompanyTab(nextTab);
      nextTab.focus();
    });
  });

  /* Contact form: local validation, then hand off to WhatsApp */
  const contactForm = document.querySelector('.contact-form');

  if (contactForm instanceof HTMLFormElement) {
    const status = contactForm.querySelector('.form-status');
    const fields = {
      nome: contactForm.querySelector('#nome'),
      telefone: contactForm.querySelector('#telefone'),
      email: contactForm.querySelector('#email'),
      mensagem: contactForm.querySelector('#mensagem'),
    };

    const onlyDigits = (value) => value.replace(/\D/g, '');

    const setFieldError = (input, message) => {
      if (!(input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement)) return;
      const field = input.closest('.field');
      const errorNode = field ? field.querySelector('.field-error') : null;

      field?.classList.toggle('has-error', Boolean(message));
      input.setAttribute('aria-invalid', message ? 'true' : 'false');

      if (errorNode) {
        errorNode.textContent = message || '';
        errorNode.hidden = !message;
      }
    };

    const validate = () => {
      const errors = [];
      const phoneDigits = fields.telefone ? onlyDigits(fields.telefone.value) : '';
      const emailValue = fields.email ? fields.email.value.trim() : '';

      const checks = [
        [fields.nome, fields.nome?.value.trim() ? '' : 'Informe seu nome.'],
        [
          fields.telefone,
          phoneDigits.length >= 10 ? '' : 'Informe um telefone com DDD.',
        ],
        [
          fields.email,
          !emailValue || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)
            ? ''
            : 'Informe um e-mail válido.',
        ],
        [fields.mensagem, fields.mensagem?.value.trim() ? '' : 'Descreva o serviço desejado.'],
      ];

      checks.forEach(([input, message]) => {
        if (!(input instanceof HTMLElement)) return;
        setFieldError(input, message);
        if (message) errors.push(input);
      });

      return errors;
    };

    Object.values(fields).forEach((input) => {
      if (!(input instanceof HTMLElement)) return;
      input.addEventListener('input', () => {
        if (input.getAttribute('aria-invalid') === 'true') {
          setFieldError(input, '');
        }
      });
    });

    if (fields.telefone instanceof HTMLInputElement) {
      fields.telefone.addEventListener('input', () => {
        const digits = onlyDigits(fields.telefone.value).slice(0, 11);
        let formatted = digits;

        if (digits.length > 2) {
          formatted = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
        }
        if (digits.length > 7) {
          formatted = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
        }

        fields.telefone.value = digits ? formatted : '';
      });
    }

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      if (status) {
        status.textContent = '';
        status.classList.remove('is-error');
      }

      const errors = validate();

      if (errors.length) {
        if (status) {
          status.textContent = 'Revise os campos destacados para continuar.';
          status.classList.add('is-error');
        }
        errors[0].focus();
        return;
      }

      const message = [
        'Olá! Gostaria de solicitar um orçamento pela página da JR SOLUÇÕES.',
        `Nome: ${fields.nome?.value.trim() ?? ''}`,
        `Telefone: ${fields.telefone?.value.trim() ?? ''}`,
        ...(fields.email?.value.trim() ? [`E-mail: ${fields.email.value.trim()}`] : []),
        `Mensagem: ${fields.mensagem?.value.trim() ?? ''}`,
      ].join('\n');

      if (status) {
        status.textContent = 'Abrindo o WhatsApp com sua mensagem…';
      }

      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      const opened = window.open(url, '_blank', 'noopener,noreferrer');

      if (!opened) {
        window.location.href = url;
      }
    });
  }
});
