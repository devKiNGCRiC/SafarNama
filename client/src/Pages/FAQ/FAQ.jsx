import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import Scene from "../../Components/Scene/Scene";

const QUESTIONS = [
  {
    topic: "Responsible travel",
    q: "What is eco-tourism?",
    a: "Travelling to natural places in a way that protects them, supports the people who live there and teaches you something about both.",
  },
  {
    topic: "Responsible travel",
    q: "How can I travel more responsibly?",
    a: "Carry your waste back, stay and eat with local families, keep your distance from wildlife, ask before taking photos of people, and follow local rules at sacred and protected places.",
  },
  {
    topic: "Tours and events",
    q: "Can I book a tour through SafarNama?",
    a: "Not yet. You can look at tours and destinations, build a day-by-day plan with the trip planner and save it. To ask about a tour, write to us.",
  },
  {
    topic: "Tours and events",
    q: "How do I register for an event?",
    a: "Open Events, choose one that has not started and press Register. You need to be logged in. You can cancel from the same page any time before it begins.",
  },
  {
    topic: "Responsible travel",
    q: "Does SafarNama run its own tours?",
    a: "No. So the day-to-day choices are up to you and the people you travel with. Many destination pages list the conservation work we know about.",
  },
  {
    topic: "Responsible travel",
    q: "Where can I learn more about travelling lightly?",
    a: "The eco-guides cover plastic, choosing local businesses, and wildlife and protected areas. Clean-up drives are listed under Events when there is one coming up.",
  },
  {
    topic: "Account",
    q: "How do I stop the newsletter?",
    a: "At the bottom of the home page, choose “unsubscribe” and enter your email. Your account is not affected.",
  },
  {
    topic: "Account",
    q: "I forgot my password. What now?",
    a: "On the log in page choose “Forgot your password?”. We email you a link that works for one hour.",
  },
];
const TOPICS = ["All", ...new Set(QUESTIONS.map((x) => x.topic))];

const FAQ = () => {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("All");
  const words = query.trim().toLowerCase();
  const shown = QUESTIONS.filter((x) => (topic === "All" || x.topic === topic) && `${x.q} ${x.a}`.toLowerCase().includes(words));

  return (
    <>
      <Scene photo="flowers" size="low" narrow title="Questions and answers">
        <p>
          Not here?{" "}
          <Link to="/contact-Us" className="sn-link">
            Write to us
          </Link>
          .
        </p>
      </Scene>
      <div className="sn-wrap narrow sn-page">
        <div className="sn-form">
          <div className="sn-search">
            <Search size={20} aria-hidden="true" />
            <input
              className="sn-input"
              type="search"
              aria-label="Search the questions"
              placeholder="Search the questions"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="sn-chips">
            {TOPICS.map((t) => (
              <button key={t} type="button" className="sn-chip" aria-pressed={t === topic} onClick={() => setTopic(t)}>
                {t}
              </button>
            ))}
          </div>
          {shown.length > 0 ? (
            <div className="sn-faq">
              {shown.map(({ q, a }) => (
                <details key={q} name="faq">
                  <summary>
                    {q} <Plus size={22} aria-hidden="true" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          ) : (
            <div className="sn-state" role="status">
              <h2>No question matches that</h2>
              <button
                type="button"
                className="sn-btn ghost"
                onClick={() => {
                  setQuery("");
                  setTopic("All");
                }}
              >
                Show all questions
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default FAQ;
