from flask import Flask, jsonify, request
from flask_cors import CORS
import threading
import time
from packet_capture import stats, start_monitoring, stop_monitoring, get_interfaces

app = Flask(__name__)
CORS(app)

def update_history_periodically():
    while True:
        stats.tick()
        time.sleep(1)

# Start history updater thread
threading.Thread(target=update_history_periodically, daemon=True).start()

@app.route('/api/summary', methods=['GET'])
def get_summary():
    with stats.lock:
        data = {
            "status": "Running" if stats.running else "Stopped",
            "total_packets": stats.total_packets,
            "total_bytes": stats.total_bytes,
            "protocol_summary": dict(stats.protocols.most_common(5)),
            "interface": stats.interface,
            "error": stats.error
        }
    return jsonify(data)

@app.route('/api/traffic', methods=['GET'])
def get_traffic():
    with stats.lock:
        history_list = list(stats.history)
    return jsonify(history_list)

@app.route('/api/protocols', methods=['GET'])
def get_protocols():
    with stats.lock:
        protocols = dict(stats.protocols)
        total = sum(protocols.values()) if protocols else 1
        percentages = {k: round((v / total) * 100, 2) for k, v in protocols.items()}
        data = {
            "counts": protocols,
            "percentages": percentages
        }
    return jsonify(data)

@app.route('/api/devices', methods=['GET'])
def get_devices():
    with stats.lock:
        src = dict(stats.src_ips.most_common(10))
        dst = dict(stats.dst_ips.most_common(10))
    return jsonify({"source_ips": src, "destination_ips": dst})

@app.route('/api/interfaces', methods=['GET'])
def list_interfaces():
    return jsonify(get_interfaces())

@app.route('/api/control/start', methods=['POST'])
def handle_start():
    data = request.json
    interface = data.get('interface')
    if not interface:
        return jsonify({"message": "Interface required"}), 400
    if start_monitoring(interface):
        return jsonify({"message": "Started"})
    return jsonify({"message": "Already running"}), 400

@app.route('/api/control/stop', methods=['POST'])
def handle_stop():
    stop_monitoring()
    return jsonify({"message": "Stopped"})

@app.route('/api/control/reset', methods=['POST'])
def handle_reset():
    stats.reset()
    return jsonify({"message": "Reset statistics"})

if __name__ == '__main__':
    app.run(debug=True, port=5000, use_reloader=False)
