import { edenTreaty } from "@elysiajs/eden";
import type { App as ElysiaApp } from "../../api/src";

import styles from "./app.module.scss";
import React from "react";
import { Card } from "@mantine/core";
import type { LiveUsageResult } from "../../api/src/helpers/octopus";
import type { SunsynkFlow } from "../../api/src/helpers/sunsynk";
import { type TapoDevicesResponse } from "../../api/src/helpers/tapo";
import { isTapoSingleUsage, isTapoUsageWithChildren } from "./helpers/tapo";

const client = edenTreaty<ElysiaApp>("http://localhost:3000");

function App() {
  const [octopusLiveData, setOctopusLiveData] =
    React.useState<LiveUsageResult | null>(null);
  const [sunsynkLiveData, setSunsynkLiveData] =
    React.useState<SunsynkFlow | null>(null);
  const [tapoLiveData, setTapoLiveData] =
    React.useState<TapoDevicesResponse | null>(null);

    const refreshTimer = React.useRef<number | null>(null);

  const fetchData = async () => {
    const { data: _octopusLive } = await client.octopus.live.get();
    setOctopusLiveData(_octopusLive);

    const { data: _sunsynkLive } = await client.sunsynk.live.get();
    setSunsynkLiveData(_sunsynkLive);

    const { data: _tapoLive } = await client.tapo.live.get();
    setTapoLiveData(_tapoLive);
  };

  React.useEffect(() => {
    refreshTimer.current = window.setInterval(() => {
      fetchData();
    }, 60 * 1000); // Refresh every 60 seconds
    fetchData();

    return () => {
      if (refreshTimer.current) {
        clearInterval(refreshTimer.current);
      }
    }
  }, []);

  return (
    <div className={styles.view}>
      <Card className={styles.energyCard} shadow="sm" padding="lg">
        <h2>Grid Usage</h2>
        {octopusLiveData && sunsynkLiveData && (
          <div>
            <div>
              <span>🐙</span>
              {`${octopusLiveData.demand ?? '?'}W`}
            </div>
            <div>
              <span>🔀</span>
              {`${sunsynkLiveData?.gridOrMeterPower}W`}
            </div>
          </div>
        )}
      </Card>
      <Card className={styles.energyCard} shadow="sm" padding="lg">
        <h2>Solar Generation</h2>
        <div>
          {sunsynkLiveData && (
            <div>
              <span>☀️</span>
              {`${sunsynkLiveData.pvPower}W`}
            </div>
          )}
        </div>
      </Card>
      <Card className={styles.energyCard} shadow="sm" padding="lg">
        <h2>Battery</h2>
        {sunsynkLiveData && (
          <div>
            <div>
              <span>🔋</span>
              {`${sunsynkLiveData.battPower}W`}
              <div className={styles.chargeMessage}>{`${sunsynkLiveData.battPower > 0 ? "🔴Discharging" : "🟢Charging"}(${sunsynkLiveData.soc}%)`}</div>
            </div>
          </div>
        )}
      </Card>
      <Card  shadow="sm" padding="lg">
        <h2>Devices</h2>
        {tapoLiveData && (
          <>
            <div>{`${tapoLiveData.currentTotalUsage}W`}</div>
            <div>
              {tapoLiveData.devices.map((device) => {
                if (isTapoUsageWithChildren(device.usage)) {
                  return device.usage.children.map((child) => (
                    <div key={`${device.ipAddress}-${child.child.deviceId}`}>
                      {child.child.nickname}:{" "}
                      {child.currentPower?.current_power}W
                    </div>
                  ));
                } else if (isTapoSingleUsage(device.usage)) {
                  return (
                    <div key={device.ipAddress}>
                      {device.alias}: {device.usage.currentPower?.current_power}
                      W
                    </div>
                  );
                } else {
                  return null;
                }
              })}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

export default App;
