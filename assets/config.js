/* QuickSwitch Movers: site settings the owner fills in. No rebuild needed, just edit and re-upload this one file.
   Leave a value as '' to keep that feature switched off. */
window.QS_CONFIG = {
  // Quote form -> Wix email. Paste the link from Wix Automations (trigger: Webhook received, action: Send an email).
  // Any other inbound webhook link works too.
  webhookUrl: '',
  // How the form data is sent. Try 'json-simple' first for Wix Automations. If the test email arrives empty, try 'form', then 'json'.
  webhookFormat: 'json-simple',
  // Optional email copy of every quote request (free key from web3forms.com tied to the business inbox).
  web3formsKey: '',

  // Live Google star rating. With both values filled in, the rating and review count on the site are read
  // from Google every time a page showing them loads, so they are never more than a day old.
  // Left empty, the site shows the numbers typed into the pages (4.7 stars, 100 reviews).
  googlePlaceId: '',
  googleMapsKey: '',

  // Google Analytics 4 measurement ID, e.g. 'G-XXXXXXXXXX'
  ga4Id: '',
  // Google Ads ID, e.g. 'AW-123456789', and the conversion labels for a sent quote form and a tapped phone number
  adsId: '',
  adsQuoteLabel: '',
  adsCallLabel: ''
};
