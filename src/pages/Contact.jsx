import { site } from '../site.config'
import Seo from '../components/Seo'
import PhoneForm from '../components/PhoneForm'
import { ArrowRight, Check, Instagram, Phone, YouTube } from '../components/Icons'

const updates = ['New podcast episodes', 'Easy-to-read articles', 'Community news and events']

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
          <h1 className="contact-page__title">
            We’d love to <span className="contact-page__accent">hear from you.</span>
          </h1>
          <p className="contact-page__lead">
            Questions, topic ideas, collaborations, or just to say hello. Your question could become our next episode.
          </p>
          <p style={{ marginTop: 16 }}>
            <a href="/assessment/index.html" className="link-arrow">
              Wondering if it’s perimenopause? Take the 1-minute check <ArrowRight />
            </a>
          </p>
        </div>

        <div className="panel contact-page__card">
          <div className="contact-page__card-head">
            <span className="panel__icon"><Phone /></span>
            <div>
              <h2>Get updates on your phone</h2>
              <p>Free, and you can opt out anytime.</p>
            </div>
          </div>
          <ul className="contact-page__perks">
            {updates.map((item) => (
              <li key={item}><Check width={14} height={14} /> {item}</li>
            ))}
          </ul>
          <PhoneForm source="contact" compact />
        </div>

        <div className="contact-page__social">
          <p className="contact-page__social-label">Talk to us</p>
          <a href={site.social.instagram} target="_blank" rel="noreferrer" className="contact-tile contact-tile--ink">
            <span className="contact-tile__icon"><Instagram /></span>
            <div className="contact-tile__body">
              <h2>Message us on Instagram</h2>
              <p>DM us at {site.social.instagramHandle}</p>
            </div>
            <ArrowRight className="contact-tile__arrow" />
          </a>
          <a href={site.social.youtube} target="_blank" rel="noopener noreferrer" className="contact-tile contact-tile--light">
            <span className="contact-tile__icon"><YouTube /></span>
            <div className="contact-tile__body">
              <h2>Watch the podcast</h2>
              <p>New episodes on YouTube</p>
            </div>
            <ArrowRight className="contact-tile__arrow" />
          </a>
        </div>
      </div>
    </section>
  )
}
