/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 DarknessClient and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { Button } from "@components/Button";
import { Flex } from "@components/Flex";
import { Heading } from "@components/Heading";
import { Paragraph } from "@components/Paragraph";
import CustomRPCPlugin, { setRpc } from "@plugins/customRPC";
import { Devs } from "@utils/constants";
import definePlugin, { OptionType } from "@utils/types";
import { showToast, TextInput, useMemo, useState } from "@webpack/common";

import { RpcGame, rpcGames } from "./games";

const RESULT_LIMIT = 50;
const sortedGames = [...rpcGames].sort((a, b) => a.name.localeCompare(b.name));
const gameById = new Map(rpcGames.map(game => [game.id, game]));

function applyGame(game: RpcGame) {
    const { store } = CustomRPCPlugin.settings;

    store.appID = game.id;
    store.appName = game.name;

    if (!store.enablePresence) store.enablePresence = true;
    else setRpc();

    showToast({ text: `RPC game set to ${game.name}.`, variant: "success" });
}

function clearGame() {
    const { store } = CustomRPCPlugin.settings;

    store.appID = "";
    store.appName = "";
    setRpc(true);

    showToast({ text: "RPC game cleared.", variant: "success" });
}

function GamePicker() {
    const [query, setQuery] = useState("");
    const currentGame = gameById.get(CustomRPCPlugin.settings.store.appID ?? "");

    const results = useMemo(() => {
        const search = query.trim().toLowerCase();
        if (!search) return sortedGames.slice(0, RESULT_LIMIT);

        return sortedGames
            .filter(game => game.name.toLowerCase().includes(search) || game.id.includes(search))
            .slice(0, RESULT_LIMIT);
    }, [query]);

    return (
        <Flex flexDirection="column" gap="8px">
            <Heading tag="h5">Game</Heading>
            <Paragraph>
                Search by game name or application ID. Selecting a game sets its ID and name in CustomRPC.
            </Paragraph>

            <TextInput
                type="text"
                placeholder="Search games..."
                value={query}
                onChange={setQuery}
            />

            {currentGame && (
                <Flex flexDirection="row" gap="8px" alignItems="center">
                    <Paragraph style={{ flex: 1 }}>
                        Current: {currentGame.name} ({currentGame.id})
                    </Paragraph>
                    <Button size="small" variant="dangerSecondary" onClick={clearGame}>Clear</Button>
                </Flex>
            )}

            <div style={{ maxHeight: "260px", overflowY: "auto" }}>
                {results.map(game => (
                    <Flex key={game.id} flexDirection="row" gap="8px" alignItems="center" style={{ padding: "4px 0" }}>
                        <span style={{ flex: 1 }}>{game.name}</span>
                        <span style={{ opacity: 0.6, fontSize: "0.8em" }}>{game.id}</span>
                        <Button size="min" onClick={() => applyGame(game)}>Set</Button>
                    </Flex>
                ))}
                {!results.length && <Paragraph>No games match that search.</Paragraph>}
            </div>

            <Paragraph style={{ opacity: 0.6, fontSize: "0.8em" }}>
                Showing {results.length} of {rpcGames.length} games
            </Paragraph>
        </Flex>
    );
}

const settings = definePluginSettings({
    picker: {
        type: OptionType.COMPONENT,
        default: null,
        component: GamePicker,
    },
});

export default definePlugin({
    name: "RPCGame",
    description: "Pick a game from a built-in list to show as your Rich Presence",
    tags: ["Activity", "Customisation"],
    authors: [Devs.DarknessClient],
    dependencies: ["CustomRPC"],
    settings,
});
