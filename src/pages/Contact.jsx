import { site } from '../site.config'
import Seo from '../components/Seo'
import PhoneForm from '../components/PhoneForm'
import { ArrowRight, Instagram, Phone } from '../components/Icons'

export default function Contact() {
  return (
    <section className="contact-page">
      <Seo
        title="Contact"
        path="/contact"
        description="Get in touch with Menopause India on Instagram, or sign up for updates on your phone."
      />
      <div className="container contact-page__grid">
        <div className="contact-page__intro">
          <p className="eyebrow">Contact</p>
          <h1 className="contact-page__title">We’d love to hear from you.</h1>
          <p className="contact-page__lead">Questions, topic ideas, collaborations, or just to say hello.</p>

          <div className="contact-tile">
            <span className="contact-tile__icon"><Phone /></span>
            <div className="contact-tile__body">
              <h2>Get updates on your phone</h2>
              <p>New episodes, articles and community news.</p>
              <PhoneForm source="contact" inline />
            </div>
          </div>

          <a href={site.social.instagram} target="_blank" rel="noreferrer" className="contact-tile contact-tile--ink">
            <span className="contact-tile__icon"><Instagram /></span>
            <div className="contact-tile__body">
              <h2>Message us on Instagram</h2>
              <p>DM us at {site.social.instagramHandle}</p>
            </div>
            <ArrowRight className="contact-tile__arrow" />
          </a>
        </div>
      </div>
    </section>
  )
}
