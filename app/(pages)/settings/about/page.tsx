"use client";

import packageJson from "../../../../package.json";


export default function AboutSettingsPage() {
  return (
    <div className="w-full">
      <p className="px-8 pt-6 text-lg">About</p>

      <div className=" px-8 py-6 space-y-8">
        {/* Application */}
        <section className="space-y-2">
          <h2 className="text-sm font-medium">Application</h2>
          <div className="rounded-lg p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Version</span>
              <span className="text-sm font-medium">{packageJson.version}</span>
            </div>
          </div>
        </section>

        {/* License */}
        <section className="space-y-2">
          <h2 className="text-sm font-medium">License</h2>
          <div className="rounded-lg p-4 space-y-2">
            <p className="text-sm font-medium">
              GNU General Public License v3.0
            </p>
            <p className="text-sm text-muted-foreground">
              This software is free and open-source software licensed under
              the GNU General Public License version 3. You are free to use,
              study, modify, and redistribute this software under the terms
              of the license.
            </p>
            <a
              href="https://www.gnu.org/licenses/gpl-3.0.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary hover:underline"
            >
              View GNU GPL v3.0 License →
            </a>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-medium">Disclaimer</h2>
          <div className="rounded-lg  p-4 space-y-3">
            <p className="text-sm text-muted-foreground">
              This application is an independent project and is not affiliated
              with, endorsed by, or associated with any anime studios,
              publishers, distributors, or copyright holders.
            </p>

            <p className="text-sm text-muted-foreground">
              Images, artwork, logos, metadata, and other third-party content
              displayed in this application are sourced from publicly
              accessible third-party websites and services. Such content is
              presented as-is, without modification, and remains the property
              of their respective copyright owners.
            </p>

            <p className="text-sm text-muted-foreground">
              This application does not claim ownership of third-party
              content. All trademarks, copyrights, and other intellectual
              property rights belong to their respective owners.
            </p>
          </div>
        </section>

        <section className="space-y-2">
            <h2 className="text-sm font-medium">Source Code</h2>
            <div className="rounded-lg p-4 space-y-2">
                <a
                href="https://github.com/wanhuz/yuki-cx"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                >
                View on GitHub →
                </a>
            </div>
        </section>
      </div>
    </div>
  );
}