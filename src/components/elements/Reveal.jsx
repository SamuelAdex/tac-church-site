"use client";

import { motion } from "framer-motion";
import { Children, Fragment, isValidElement } from "react";

const EASE = [0.16, 1, 0.3, 1];
const tags = {};
const motionTag = (as) => (tags[as] ||= motion.create(as));

/**
 * Rises into view out of a soft blur the first time it scrolls on screen.
 * One reveal pattern for the whole site (framer-motion; MotionConfig honours reduced motion).
 */
export default function Reveal({ as = "div", delay = 0, className = "", children, ...rest }) {
  const Tag = motionTag(as);
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 44, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1.1, ease: EASE, delay: delay / 1000 }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/**
 * Headline that rises word by word out of a mask. Strings are split into words;
 * nested elements (accents, highlights) move as one word.
 */
export function SplitReveal({ as = "h2", className = "", children, delay = 0 }) {
  const Tag = motionTag(as);
  const words = [];
  const collect = (nodes) =>
    Children.forEach(nodes, (child) => {
      if (typeof child === "string") child.split(/(\s+)/).forEach((w) => w && words.push(w));
      else if (isValidElement(child) && child.type === Fragment) collect(child.props.children);
      else if (isValidElement(child) || typeof child === "number") words.push(child);
    });
  collect(children);

  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: delay / 1000 } } }}
    >
      {words.map((w, i) =>
        typeof w === "string" && /^\s+$/.test(w) ? (
          " "
        ) : isValidElement(w) && w.type === "br" ? (
          <br key={i} />
        ) : (
          <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom -mb-[0.08em]">
            <motion.span
              className="inline-block"
              variants={{
                hidden: { y: "105%", rotate: 4 },
                show: { y: "0%", rotate: 0, transition: { duration: 1.1, ease: EASE } },
              }}
            >
              {w}
            </motion.span>
          </span>
        )
      )}
    </Tag>
  );
}
