"use client";

import { useEffect, useState } from "react";
import ServiceCheckComponent from "./ServiceCheckComponent";
import { animeBytesStatusHealth } from "@/lib/app/animebytes";
import { healthCheck } from "@/lib/api/qbittorent";
import { schedulerHealthCheck } from "@/lib/api/scheduler";
import { getQBClientSettings } from "@/lib/api/settings";

type ServiceStatus = {
  ok: boolean;
  reason?: string ;
};

export default function StatusCheckComponent() {
  const [animeBytesStatus, setAnimeBytesStatus] = useState<ServiceStatus>({ ok: false});
  const [qbStatus, setQbStatus] = useState<ServiceStatus>({ ok: false });
  const [yukiSchedulerStatus, setYukiSchedulerStatus] = useState<ServiceStatus>({ ok: false });
  

  const listOfServices = [
    { name: "AnimeBytes", status: animeBytesStatus },
    { name: "qBittorrent", status: qbStatus }, // placeholder
    { name: "Yuki Scheduler", status: yukiSchedulerStatus }, // placeholder
  ];

  useEffect(() => {
    let mounted = true;
    let checkingQB = false;
    let checkingYS = false;

    async function checkAnimeBytes() {
      try {
        const result = await animeBytesStatusHealth();

        if (mounted) {
          setAnimeBytesStatus(result);
        }
      } catch {
        if (mounted) {
          setAnimeBytesStatus({ ok: false, reason: "Health check failed" });
        }
      }
    }

    async function checkQbittorrent() {
      if (checkingQB) return;
      checkingQB = true;

      try {
        const qbSettings = await getQBClientSettings();

        const result = await healthCheck(
          qbSettings.connection.url,
          qbSettings.connection.port,
          qbSettings.connection.username,
          qbSettings.connection.password
        );

        if (mounted) {
          setQbStatus({
            ok: result.ok,
            reason: result.ok ? undefined : result.error,
          });
        }
      } catch {
        if (mounted) {
          setQbStatus({ ok: false, reason: "Health check failed" });
        }
      } finally {
        checkingQB = false;
      }
    }

    async function checkYukiScheduler() {
      if (checkingYS) return;
      checkingYS = true;

      try {
        const result = await schedulerHealthCheck();

        if (mounted) {
          setYukiSchedulerStatus({
            ok: result.ok,
            reason: result.reason,
          });
        }
      } catch {
        if (mounted) {
          setYukiSchedulerStatus({
            ok: false,
            reason: "Health check failed",
          });
        }
      } finally {
        checkingYS = false;
      }
    }

    // Initial checks
    checkAnimeBytes();
    checkQbittorrent();
    checkYukiScheduler();

    // Polling intervals
    const intervalAB = setInterval(checkAnimeBytes, 60000);
    const intervalQB = setInterval(checkQbittorrent, 15000);
    const intervalYS = setInterval(checkYukiScheduler, 15000);

    return () => {
      mounted = false;

      clearInterval(intervalAB);
      clearInterval(intervalQB);
      clearInterval(intervalYS);
    };
  }, []);

  return (
    <>
    <div className="flex flex-col gap-3 flex-wrap w-full">
      {listOfServices.map((service, index) => (
        <div key={index}>
          <ServiceCheckComponent
            key={service.name + index}
            name={service.name}
            status={service.status.ok}
            reason={service.status.reason}
          />
        </div>
      ))}
    </div>
    </>
  );
}
