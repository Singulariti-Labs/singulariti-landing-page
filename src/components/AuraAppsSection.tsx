// Add the logo file to public/aura-apps and list it here in display order.
const apps = [
  { name: "Higgsfield", file: "higgsfield.png" },
  { name: "Gmail", file: "gmail.svg" },
  { name: "Google Docs", file: "google-docs.svg" },
  { name: "Google Drive", file: "google-drive.svg" },
  { name: "GitHub", file: "github.svg", invertInDark: true },
  { name: "Google Calendar", file: "google-calendar.svg" },
  { name: "Slack", file: "slack.svg" },
  { name: "Figma", file: "figma.svg" },
  { name: "Linear", file: "linear.svg", invertInDark: true },
];

export default function AuraAppsSection() {
  return (
    <section
      className="flex flex-col items-center pb-[clamp(96px,12vw,176px)] text-center"
      aria-labelledby="aura-apps-title"
    >
      <h2
        id="aura-apps-title"
        className="px-5 text-balance text-[26px] sm:text-[32px] md:text-[40px] lg:text-[52px]"
      >
        Connect to all your apps.
      </h2>
      <p className="aura-description mt-[14px] max-w-[808px] px-5 text-muted-foreground md:mt-[28px]">
        Bring all your everyday tools together and let Aura work across them.
        From managing emails and scheduling meetings to searching files and
        organizing tasks.
      </p>

      <div
        className="aura-apps-marquee"
        role="group"
        aria-label="Connected apps"
        tabIndex={0}
      >
        {/* Two identical tracks meet at the same point when the loop restarts. */}
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1}
            style={{ animationDuration: `${apps.length * 3.5}s` }}
          >
            {apps.map(({ name, file, invertInDark }) => (
              <li key={file}>
                <img
                  src={`/aura-apps/${file}`}
                  alt={name}
                  className={invertInDark ? "dark:invert" : undefined}
                  width="56"
                  height="56"
                  draggable={false}
                />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
