use clustup_core::{
    verified_model_catalog, GuardrailConfig, ModelCatalogEntry, PairingSessionInfo, SwarmSnapshot,
    TokenStreamEvent,
};
use clustup_net::SwarmNode;
use serde::Deserialize;
use std::net::SocketAddr;
use std::time::Duration;
use tauri::ipc::Channel;
use tauri::menu::{Menu, MenuItem};
use tauri::tray::TrayIconBuilder;
use tauri::{AppHandle, Emitter, Manager, State};
use tokio::sync::mpsc;
use tracing_subscriber::EnvFilter;

pub struct AppState {
    pub node: SwarmNode,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct JoinPinRequest {
    pub addr: String,
    pub swarm_id: String,
    pub pin: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ChatRequest {
    pub prompt: String,
}

#[tauri::command]
async fn get_swarm_state(state: State<'_, AppState>) -> Result<SwarmSnapshot, String> {
    Ok(state.node.snapshot().await)
}

#[tauri::command]
async fn get_model_catalog() -> Result<Vec<ModelCatalogEntry>, String> {
    Ok(verified_model_catalog())
}

#[tauri::command]
async fn create_swarm(state: State<'_, AppState>, name: String) -> Result<SwarmSnapshot, String> {
    state
        .node
        .create_swarm(name)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn start_pairing_pin(state: State<'_, AppState>) -> Result<PairingSessionInfo, String> {
    state
        .node
        .start_pairing_window()
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn join_swarm_pin(
    state: State<'_, AppState>,
    request: JoinPinRequest,
) -> Result<SwarmSnapshot, String> {
    let addr: SocketAddr = request
        .addr
        .trim()
        .parse()
        .map_err(|e| format!("invalid peer address '{}': {e}", request.addr))?;
    state
        .node
        .join_swarm_by_pin(addr, request.swarm_id, request.pin)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn join_swarm_link(state: State<'_, AppState>, uri: String) -> Result<SwarmSnapshot, String> {
    state
        .node
        .join_swarm_by_uri(&uri)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn leave_swarm(state: State<'_, AppState>) -> Result<SwarmSnapshot, String> {
    state.node.leave_swarm().await.map_err(|e| e.to_string())
}

#[tauri::command]
async fn set_active_model(
    state: State<'_, AppState>,
    model_id: String,
) -> Result<SwarmSnapshot, String> {
    state
        .node
        .set_active_model(model_id)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn update_guardrails(
    state: State<'_, AppState>,
    guardrails: GuardrailConfig,
) -> Result<SwarmSnapshot, String> {
    state
        .node
        .update_guardrails(guardrails)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn toggle_fault_injection(
    state: State<'_, AppState>,
    node_id: String,
) -> Result<SwarmSnapshot, String> {
    state
        .node
        .toggle_fault_injection(node_id)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn chat_generate(
    state: State<'_, AppState>,
    request: ChatRequest,
    on_event: Channel<TokenStreamEvent>,
) -> Result<(), String> {
    let (tx, mut rx) = mpsc::channel::<TokenStreamEvent>(64);
    let node = state.node.clone();
    let prompt = request.prompt;

    tokio::spawn(async move {
        let _ = node.run_ring_chat_demo(prompt, tx).await;
    });

    while let Some(ev) = rx.recv().await {
        if on_event.send(ev).is_err() {
            break;
        }
    }
    Ok(())
}

fn spawn_telemetry_emitter(app: AppHandle, node: SwarmNode) {
    tauri::async_runtime::spawn(async move {
        let mut tick = tokio::time::interval(Duration::from_millis(500));
        loop {
            tick.tick().await;
            let snap = node.snapshot().await;
            let _ = app.emit("swarm://telemetry", &snap);
        }
    });
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let _ = tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("info")),
        )
        .try_init();

    tauri::Builder::default()
        .setup(|app| {
            let port = std::env::var("CLUSTUP_PORT")
                .ok()
                .and_then(|v| v.parse::<u16>().ok())
                .unwrap_or(0);

            let node = tauri::async_runtime::block_on(SwarmNode::start(port))
                .expect("failed to start ClustUp QUIC P2P node");

            app.manage(AppState { node: node.clone() });
            spawn_telemetry_emitter(app.handle().clone(), node);

            // Cross-platform System Tray (plan.md §2)
            let show_item = MenuItem::with_id(app, "show", "Open ClustUp", true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", "Quit ClustUp", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show_item, &quit_item])?;

            let mut tray = TrayIconBuilder::new()
                .menu(&menu)
                .tooltip("ClustUp P2P LLM Swarm")
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => {
                        if let Some(win) = app.get_webview_window("main") {
                            let _ = win.show();
                            let _ = win.set_focus();
                        }
                    }
                    "quit" => {
                        if let Some(state) = app.try_state::<AppState>() {
                            state.node.shutdown();
                        }
                        app.exit(0);
                    }
                    _ => {}
                });

            if let Some(icon) = app.default_window_icon().cloned() {
                tray = tray.icon(icon);
            }
            let _ = tray.build(app);

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_swarm_state,
            get_model_catalog,
            create_swarm,
            start_pairing_pin,
            join_swarm_pin,
            join_swarm_link,
            leave_swarm,
            set_active_model,
            update_guardrails,
            toggle_fault_injection,
            chat_generate,
        ])
        .run(tauri::generate_context!())
        .expect("error while running ClustUp desktop application");
}
