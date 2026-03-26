import threading
import time
from scapy.all import sniff, IP, TCP, UDP, ICMP, get_if_list
from collections import deque, Counter

class TrafficStats:
    def __init__(self):
        self.total_packets = 0
        self.total_bytes = 0
        self.protocols = Counter()
        self.src_ips = Counter()
        self.dst_ips = Counter()
        self.history = deque(maxlen=60)  # Last 60 data points (points every 1s)
        self.lock = threading.Lock()
        self.running = False
        self.interface = None
        self.error = None
        self.current_window_packets = 0
        self.current_window_bytes = 0
        self.last_update_time = time.time()

    def reset(self):
        with self.lock:
            self.total_packets = 0
            self.total_bytes = 0
            self.protocols.clear()
            self.src_ips.clear()
            self.dst_ips.clear()
            self.history.clear()
            self.current_window_packets = 0
            self.current_window_bytes = 0
            self.last_update_time = time.time()
            self.error = None

    def update(self, packet):
        with self.lock:
            self.total_packets += 1
            self.current_window_packets += 1
            
            p_len = len(packet)
            self.total_bytes += p_len
            self.current_window_bytes += p_len

            if packet.haslayer(IP):
                self.src_ips[packet[IP].src] += 1
                self.dst_ips[packet[IP].dst] += 1
                
                proto = "Other"
                if packet.haslayer(TCP):
                    proto = "TCP"
                elif packet.haslayer(UDP):
                    proto = "UDP"
                elif packet.haslayer(ICMP):
                    proto = "ICMP"
                
                self.protocols[proto] += 1

    def tick(self):
        """Called every second to update history."""
        with self.lock:
            now = time.time()
            elapsed = now - self.last_update_time
            if elapsed <= 0: elapsed = 1
            
            pps = self.current_window_packets / elapsed
            bps = (self.current_window_bytes * 8) / elapsed # Bits per second
            
            self.history.append({
                "timestamp": now,
                "pps": round(pps, 2),
                "bps": round(bps, 2)
            })
            
            self.current_window_packets = 0
            self.current_window_bytes = 0
            self.last_update_time = now

stats = TrafficStats()

def packet_callback(packet):
    stats.update(packet)

def sniffer_thread(interface):
    print(f"[*] Starting sniffer on {interface}")
    try:
        sniff(iface=interface, prn=packet_callback, store=0, stop_filter=lambda x: not stats.running)
    except Exception as e:
        error_msg = str(e)
        print(f"[!] Sniffer error: {error_msg}")
        with stats.lock:
            stats.error = error_msg
            stats.running = False

def start_monitoring(interface):
    if stats.running:
        return False
    stats.interface = interface
    stats.running = True
    stats.error = None
    thread = threading.Thread(target=sniffer_thread, args=(interface,), daemon=True)
    thread.start()
    return True

def stop_monitoring():
    stats.running = False

def get_interfaces():
    try:
        return get_if_list()
    except:
        return []

