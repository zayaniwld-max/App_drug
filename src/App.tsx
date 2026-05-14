import { useMemo, useState, useEffect, useRef } from "react";
import LoginPage from "./components/LoginPage";
import { 
  Users, 
  Share2, 
  LayoutDashboard, 
  FileText, 
  Settings, 
  Plus, 
  Search, 
  Activity, 
  MapPin, 
  Flag, 
  ShieldAlert,
  Bell,
  MoreVertical,
  X,
  Target,
  Download,
  Eye,
  Trash2,
  Edit,
  TrendingUp,
  PieChart as PieChartIcon,
  BarChart as BarChartIcon,
  Clock,
  Globe,
  Lock,
  User,
  Database,
  ArrowUpRight,
  Info,
  Quote,
  Printer
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import * as d3 from "d3";
import { MapContainer, TileLayer, Marker, Popup, GeoJSON, LayersControl, LayerGroup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet icon issue
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from "recharts";

// --- MOCK DATA ---
const INITIAL_TARGETS = [
  { 
    id: 1, 
    name: "وليد الزياني", 
    firstName: "وليد",
    lastName: "الزياني",
    nickname: "البارون",
    fatherName: "صالح بن علي",
    motherName: "فطومة بن رمضان",
    dob: "1985-06-15",
    idNumber: "07654321",
    eduLevel: "ثانوي",
    job: "عامل يومي / مهرب",
    address: "حي التضامن، تونس",
    usualPlaces: "المقاهي الشعبية، نقاط العبور الحدودية",
    status: "مطلوب للعدالة", 
    role: "مزود (بارون)", 
    location: "تونس الكبرى", 
    nationality: "تونسي", 
    network: "شبكة المتوسط (هيروين)", 
    danger: "مرتفع", 
    activity: "منذ 5 دقائق", 
    addedDate: "2024-05-10",
    legalCases: [
      { caseNumber: "124/2023", unit: "فرقة مكافحة المخدرات القرجاني", subject: "توريد مواد مخدرة" },
      { caseNumber: "88/2024", unit: "سرية حرس الحدود", subject: "اجتياز الحدود بصفة غير قانونية" }
    ],
    relationships: [
      { targetId: 4, type: "توريد مخدرات" },
      { targetId: 7, type: "ترويج رقمي" }
    ]
  },
  { 
    id: 2, 
    name: "محمد القاسمي", 
    firstName: "محمد",
    lastName: "القاسمي",
    nickname: "حمّة",
    fatherName: "علالة",
    motherName: "مبروكة",
    dob: "1992-03-22",
    idNumber: "09122334",
    eduLevel: "جامعي (منقطع)",
    job: "بدون عمل",
    address: "حي الأنس، صفاقس",
    status: "قيد الإيقاف", 
    role: "منسق توزيع",
    location: "صفاقس",
    nationality: "تونسي",
    network: "شبكة الجنوب",
    danger: "متوسط",
    activity: "منذ 1 ساعة",
    addedDate: "2024-05-12",
    legalCases: [],
    relationships: [
      { targetId: 1, type: "توزيع" }
    ]
  },
  { 
    id: 3, 
    name: "أمين الطرابلسي", 
    firstName: "أمين", 
    lastName: "الطرابلسي", 
    nickname: "الذيب", 
    status: "تحت المراقبة", 
    role: "غسيل أموال (مخدرات)", 
    location: "سوسة", 
    nationality: "ليبي", 
    network: "شبكة الساحل", 
    danger: "مرتفع", 
    activity: "منذ 30 دقيقة", 
    addedDate: "2024-05-05", 
    legalCases: [], 
    relationships: [
      { targetId: 5, type: "توزيع تجزئة" }
    ] 
  },
  { 
    id: 4, 
    name: "كريم بن صالح", 
    firstName: "كريم", 
    lastName: "بن صالح", 
    nickname: "كيمو", 
    status: "مطلوب للعدالة", 
    role: "ناقل (Couriers)", 
    location: "بنزرت", 
    nationality: "تونسي", 
    network: "شبكة المتوسط (كوكايين)", 
    danger: "متوسط", 
    activity: "منذ 1 ساعة", 
    addedDate: "2024-05-12", 
    legalCases: [], 
    relationships: [
      { targetId: 2, type: "نقاط تسليم" }
    ] 
  },
  { 
    id: 5, 
    name: "سارة الماجري", 
    firstName: "سارة", 
    lastName: "الماجري", 
    nickname: "اللّيدي", 
    status: "تحت المراقبة", 
    role: "مستهلك مصنف", 
    location: "نابل", 
    nationality: "تونسية", 
    network: "شبكة الوطن القبلي", 
    danger: "منخفض", 
    activity: "منذ 2 ساعة", 
    addedDate: "2024-05-01", 
    legalCases: [], 
    relationships: [
      { targetId: 1, type: "رصد ميداني" }
    ] 
  },
  { 
    id: 6, 
    name: "مراد الفهري", 
    firstName: "مراد", 
    lastName: "الفهري", 
    nickname: "الصحراوي", 
    status: "مطلوب للعدالة", 
    role: "تهريب عابر للحدود", 
    location: "القصرين", 
    nationality: "تونسي", 
    network: "شبكة الحدود (حبوب)", 
    danger: "مرتفع", 
    activity: "منذ 15 دقيقة", 
    addedDate: "2024-05-11", 
    legalCases: [], 
    relationships: [
      { targetId: 1, type: "تهريب عابر" },
      { targetId: 4, type: "طرق إمداد" }
    ] 
  },
  { 
    id: 7, 
    name: "الهادي بالشيخ", 
    firstName: "الهادي", 
    lastName: "بالشيخ", 
    nickname: "بروفيسور", 
    status: "قيد الإيقاف", 
    role: "ترويج رقمي", 
    location: "تونس", 
    nationality: "تونسي", 
    network: "المنصات المشبوهة", 
    danger: "متوسط", 
    activity: "منذ 3 ساعات", 
    addedDate: "2024-04-20", 
    legalCases: [], 
    relationships: [
      { targetId: 2, type: "دفع إلكتروني" }
    ] 
  }
];

const INITIAL_REPORTS = [
  { id: 1, title: "تقرير رصد شحنة كوكايين مخبأة", date: "2024-05-13", type: "مداهمة", status: "سري للغاية", author: "فرقة مكافحة المخدرات" },
  { id: 2, title: "تحليل التحويلات المالية للمروجين", date: "2024-05-12", type: "استخباراتي", status: "سري", author: "التحقيق المالي" },
  { id: 3, title: "قائمة بؤر الترويج السوداء - بنزرت", date: "2024-05-11", type: "ميداني", status: "سري للغاية", author: "الأمن الوطني" },
  { id: 4, title: "تحديث سجل المستهلكين الخاضعين للعلاج", date: "2024-05-10", type: "إحصائي", status: "عادي", author: "الصحة / الأمن" },
];

const ANALYTICS_DATA = [
  { name: 'السبت', value: 40 },
  { name: 'الأحد', value: 30 },
  { name: 'الاثنين', value: 65 },
  { name: 'الثلاثاء', value: 45 },
  { name: 'الأربعاء', value: 90 },
  { name: 'الخميس', value: 75 },
  { name: 'الجمعة', value: 55 },
];

const DANGER_DISTRIBUTION = [
  { name: 'مرتفع', value: 3, color: '#ef4444' },
  { name: 'متوسط', value: 3, color: '#f59e0b' },
  { name: 'منخفض', value: 1, color: '#3b82f6' },
];

type Node = { id: number; name: string; role: string; danger: string; x?: number; y?: number };
type Link = { source: number | Node; target: number | Node; type: string };

// --- COMPONENTS ---

const NetworkGraph = ({ targets, links }: { targets: any[], links: any[] }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredNode, setHoveredNode] = useState<number | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 800;
    const height = 600;

    const svg = d3.select(svgRef.current)
      .attr("viewBox", [0, 0, width, height])
      .attr("width", "100%")
      .attr("height", "100%");

    svg.selectAll("*").remove();

    // Create a simulation
    const simulation = d3.forceSimulation(targets as Node[])
      .force("link", d3.forceLink(links as Link[]).id((d: any) => d.id).distance(150))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(50));

    const container = svg.append("g");

    // Zoom setup
    const zoom = d3.zoom().on("zoom", (event) => {
      container.attr("transform", event.transform);
    });
    // @ts-ignore
    svg.call(zoom);

    // Links
    const link = container.append("g")
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", (d: any) => hoveredNode && (d.source.id === hoveredNode || d.target.id === hoveredNode) ? 3 : 1.5)
      .attr("stroke", (d: any) => hoveredNode && (d.source.id === hoveredNode || d.target.id === hoveredNode) ? "#ef4444" : "#334155")
      .attr("stroke-opacity", (d: any) => {
        if (!hoveredNode) return 0.6;
        return (d.source.id === hoveredNode || d.target.id === hoveredNode) ? 1 : 0.1;
      });

    // Link labels
    const linkLabels = container.append("g")
      .selectAll("text")
      .data(links)
      .join("text")
      .attr("font-size", "9px")
      .attr("fill", "#94a3b8")
      .attr("text-anchor", "middle")
      .attr("dy", -5)
      .attr("opacity", (d: any) => hoveredNode && (d.source.id === hoveredNode || d.target.id === hoveredNode) ? 1 : 0)
      .text((d: any) => d.type);

    // Nodes
    const node = container.append("g")
      .selectAll("g")
      .data(targets)
      .join("g")
      .attr("cursor", "pointer")
      .attr("opacity", (d: any) => {
        if (!hoveredNode) return 1;
        const isNeighbor = links.some(l => 
          (l.source.id === hoveredNode && l.target.id === d.id) || 
          (l.target.id === hoveredNode && l.source.id === d.id)
        );
        return (d.id === hoveredNode || isNeighbor) ? 1 : 0.2;
      })
      .on("mouseenter", (event, d: any) => setHoveredNode(d.id))
      .on("mouseleave", () => setHoveredNode(null))
      .call(
        d3.drag<any, any>()
          .on("start", (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on("drag", (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on("end", (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      );

    node.append("circle")
      .attr("r", (d: any) => {
        const degree = links.filter(l => l.source.id === d.id || l.target.id === d.id).length;
        return 20 + (degree * 3);
      })
      .attr("fill", (d: any) => d.danger === "مرتفع" ? "#ef4444" : d.danger === "متوسط" ? "#f59e0b" : "#3b82f6")
      .attr("stroke", (d: any) => hoveredNode === d.id ? "#fff" : "rgba(255,255,255,0.1)")
      .attr("stroke-width", 2)
      .style("filter", (d: any) => `drop-shadow(0 0 ${hoveredNode === d.id ? "12px" : "4px"} ${d.danger === "مرتفع" ? "rgba(239,68,68,0.4)" : "rgba(59,130,246,0.3)"})`);

    node.append("text")
      .text((d: any) => d.name)
      .attr("y", 40)
      .attr("text-anchor", "middle")
      .attr("fill", "white")
      .attr("font-size", "12px")
      .attr("font-weight", "bold");

    node.append("text")
      .text((d: any) => d.role)
      .attr("y", 55)
      .attr("text-anchor", "middle")
      .attr("fill", "#94a3b8")
      .attr("font-size", "10px");

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      linkLabels
        .attr("x", (d: any) => (d.source.x + d.target.x) / 2)
        .attr("y", (d: any) => (d.source.y + d.target.y) / 2);

      node.attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

  }, [targets, links, hoveredNode]);

  return (
    <div className="relative w-full h-full bg-slate-950/50 rounded-3xl overflow-hidden border border-slate-800">
      <svg ref={svgRef} className="w-full h-full" />
      <div className="absolute top-4 right-4 pointer-events-none">
        <div className="bg-slate-900/80 backdrop-blur-md p-4 rounded-3xl border border-slate-700/50 text-xs text-slate-300 space-y-3 min-w-[160px] shadow-2xl">
          <div className="space-y-1">
            <p className="flex items-center gap-2 font-bold text-slate-100 mb-2 border-b border-slate-800 pb-2">مفاتيح الخريطة</p>
            <p className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" /> خطر مرتفع</p>
            <p className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" /> خطر متوسط</p>
            <p className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" /> خطر منخفض</p>
          </div>
          
          {hoveredNode && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="pt-3 border-t border-slate-800"
            >
              <div className="bg-slate-950/50 p-3 rounded-2xl border border-slate-800">
                 <p className="text-[10px] text-red-400 font-black mb-2 flex items-center justify-between">
                    <span>العلاقات المباشرة</span>
                    <span className="bg-red-500/10 px-1.5 rounded-md border border-red-500/20">
                      {links.filter(l => l.source.id === hoveredNode || l.target.id === hoveredNode).length}
                    </span>
                 </p>
                 <div className="space-y-1.5 max-h-[150px] overflow-y-auto custom-scrollbar pr-1">
                    {links.filter(l => (l.source as any).id === hoveredNode || (l.target as any).id === hoveredNode).map((l, i) => {
                      const other = (l.source as any).id === hoveredNode ? l.target : l.source;
                      return (
                        <div key={i} className="flex flex-col gap-1 bg-slate-900/50 p-1.5 rounded-lg border border-slate-800/50">
                           <span className="text-white text-[10px] font-bold">{(other as any).name}</span>
                           <span className="text-slate-500 text-[9px]">{l.type}</span>
                        </div>
                      );
                    })}
                 </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

const { BaseLayer, Overlay } = LayersControl;

const TunisiaMap = ({ targets }: { targets: any[] }) => {
  const [selectedTarget, setSelectedTarget] = useState<any>(null);
  
  // Standard Tunisia GeoJSON Outline
  const tunisiaGeoJson: any = {
    "type": "Feature",
    "properties": { "name": "Tunisia" },
    "geometry": {
      "type": "MultiPolygon",
      "coordinates": [[[[11.595088,33.159247],[11.39343,32.327663],[9.48214,30.307503],[7.525539,32.228514],[7.6322,33.916104],[8.232305,34.616053],[8.132,36.816],[8.632,36.916],[9.143437,37.316016],[9.832223,37.316016],[10.370217,37.189518],[11.02,37.016335],[11.109968,36.480003],[10.509971,36.480003],[10.83222,35.816003],[11.132221,34.916],[11.032223,33.816],[11.595088,33.159247]]]]
    }
  };

  const cityCoords: { [key: string]: [number, number] } = {
    "تونس": [36.8065, 10.1815],
    "تونس الكبرى": [36.8065, 10.1815],
    "صفاقس": [34.7400, 10.7600],
    "سوسة": [35.8256, 10.6369],
    "بنزرت": [37.2744, 9.8739],
    "نابل": [36.45, 10.74],
    "القصرين": [35.17, 8.83],
    "مدنين": [33.3, 10.5],
    "قابس": [33.8, 10.1],
    "توزر": [33.9, 8.1],
    "الكاف": [36.1, 8.7],
    "القيروان": [35.7, 10.1],
    "المنستير": [35.7, 10.8],
    "المهدية": [35.5, 11.0],
    "باجة": [36.7, 9.2],
    "جندوبة": [36.5, 8.8],
    "زغوان": [36.4, 10.1],
    "سليانة": [36.0, 9.3],
    "سيدي بوزيد": [35.0, 9.5],
    "تطاوين": [32.9, 10.4],
    "قبلي": [33.7, 8.9]
  };

  // Mock Police Units
  const policeUnits = [
    { id: 'p1', name: 'وحدة التدخل السريع - تونس', coords: [36.82, 10.15], type: 'شرطة' },
    { id: 'p2', name: 'فرقة مكافحة المخدرات - سوسة', coords: [35.83, 10.60], type: 'شرطة' },
    { id: 'p3', name: 'الحرس الوطني - القصرين', coords: [35.15, 8.80], type: 'حرس' },
    { id: 'p4', name: 'الدوريات الصحراوية - تطاوين', coords: [32.90, 10.45], type: 'حرس' },
    { id: 'p5', name: 'قوات الأمن - بنزرت', coords: [37.25, 9.85], type: 'شرطة' },
  ];

  // Activity Heatmap Points
  const activityHotspots = [
    { coords: [36.80, 10.18], intensity: 0.8 },
    { coords: [36.85, 10.30], intensity: 0.6 },
    { coords: [34.75, 10.75], intensity: 0.7 },
    { coords: [35.82, 10.63], intensity: 0.5 },
    { coords: [33.88, 10.10], intensity: 0.4 },
  ];

  const customIcon = (danger: string) => new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-' + (danger === 'مرتفع' ? 'red' : 'orange') + '.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  const policeIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  return (
    <div className="w-full h-full bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl relative">
      <MapContainer 
        center={[34.0, 9.5]} 
        zoom={6.5} 
        style={{ height: '100%', width: '100%', background: '#0f172a' }}
        zoomControl={false}
      >
        <LayersControl position="topright">
          <BaseLayer checked name="الخارطة الليلية">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
          </BaseLayer>
          <BaseLayer name="خريطة الأقمار الصناعية">
            <TileLayer
              attribution='&copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          </BaseLayer>

          <Overlay checked name="الأهداف المرصودة">
            <LayerGroup>
              {targets.map(target => {
                const loc = target.location || "تونس";
                const coords = cityCoords[loc] || [36.8065, 10.1815];
                const finalCoords: [number, number] = [
                  coords[0] + (Math.random() - 0.5) * 0.1,
                  coords[1] + (Math.random() - 0.5) * 0.1
                ];

                return (
                  <Marker 
                    key={target.id} 
                    position={finalCoords} 
                    icon={customIcon(target.danger)}
                    eventHandlers={{
                      click: () => setSelectedTarget(target),
                    }}
                  >
                    <Popup className="custom-popup">
                      <div className="text-right font-sans" dir="rtl">
                        <p className="font-black text-slate-900">{target.name}</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase">{target.role}</p>
                        <p className="text-[10px] mt-1 font-bold text-red-600">{target.danger === 'مرتفع' ? 'عالي الخطورة' : 'متوسط الخطورة'}</p>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </LayerGroup>
          </Overlay>

          <Overlay name="وحدات الأمن والتعزيزات">
            <LayerGroup>
              {policeUnits.map(unit => (
                <Marker key={unit.id} position={unit.coords as [number, number]} icon={policeIcon}>
                  <Popup>
                    <div className="text-right font-sans" dir="rtl">
                      <p className="font-black text-blue-800">{unit.name}</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">{unit.type}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                        <span className="text-[9px] font-bold text-blue-600">نشط ميدانياً</span>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </LayerGroup>
          </Overlay>

          <Overlay name="خريطة النشاط الإجرامي (حرارية)">
            <LayerGroup>
              {activityHotspots.map((spot, i) => (
                <Circle
                  key={i}
                  center={spot.coords as [number, number]}
                  pathOptions={{
                    fillColor: '#ef4444',
                    fillOpacity: spot.intensity * 0.4,
                    color: 'transparent',
                    stroke: false
                  }}
                  radius={30000 * spot.intensity}
                />
              ))}
            </LayerGroup>
          </Overlay>

          <Overlay checked name="الحدود الجغرافية">
            <GeoJSON 
              data={tunisiaGeoJson}
              style={{
                fillColor: '#ef4444',
                weight: 2,
                opacity: 0.3,
                color: '#ef4444',
                fillOpacity: 0.05,
              }}
            />
          </Overlay>
        </LayersControl>
      </MapContainer>

      <div className="absolute top-6 left-6 flex flex-col gap-2 z-[500]">
         <div className="px-4 py-3 bg-slate-950/80 border border-slate-800 backdrop-blur-xl rounded-2xl">
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">توزيع الأهداف ميدانياً (Leaflet)</h4>
            <div className="flex items-center gap-3">
               <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-[9px] text-slate-300 font-bold">عالي الخطورة</span>
               </div>
               <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="text-[9px] text-slate-300 font-bold">متوسط</span>
               </div>
            </div>
         </div>
      </div>

      <AnimatePresence>
        {selectedTarget && (
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className="absolute top-6 right-6 w-72 bg-slate-950/90 border border-slate-800 backdrop-blur-2xl rounded-3xl p-6 shadow-2xl z-[500]"
            dir="rtl"
          >
            <div className="flex items-start justify-between mb-4">
               <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    selectedTarget.danger === "مرتفع" ? "bg-red-500/20 text-red-500" : "bg-amber-500/20 text-amber-500"
                  }`}>
                    <Target className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white">{selectedTarget.name}</h4>
                    <p className="text-[10px] text-slate-500 font-bold uppercase">{selectedTarget.role}</p>
                  </div>
               </div>
               <button onClick={() => setSelectedTarget(null)} className="p-1.5 rounded-lg bg-slate-800 text-slate-500 hover:text-white transition-all">
                  <X className="w-3.5 h-3.5" />
               </button>
            </div>
            
            <div className="space-y-4">
               <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-900/50 p-3 rounded-2xl border border-slate-800">
                     <p className="text-[9px] text-slate-500 font-bold uppercase mb-1">الموقع</p>
                     <p className="text-xs text-white font-bold">{selectedTarget.location}</p>
                  </div>
                  <div className="bg-slate-900/50 p-3 rounded-2xl border border-slate-800">
                     <p className="text-[9px] text-slate-500 font-bold uppercase mb-1">الحالة</p>
                     <p className={`text-xs font-black ${
                       selectedTarget.status === "مطلوب للعدالة" ? "text-red-500" : "text-amber-500"
                     }`}>{selectedTarget.status}</p>
                  </div>
               </div>
               
               <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800">
                  <p className="text-[9px] text-slate-500 font-bold uppercase mb-2">آخر نشاط مرصود</p>
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                     <Activity className="w-3.5 h-3.5 text-blue-500" />
                     {selectedTarget.activity || "نشاط مشبوه"}
                  </div>
               </div>

               <button className="w-full py-3 bg-red-600 hover:bg-red-500 text-white text-[10px] font-black rounded-xl transition-all shadow-lg shadow-red-500/20 uppercase tracking-widest">
                  فتح الملف الكامل
               </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem("shield-auth-user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (userData: any) => {
    setUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem("shield-auth-user", JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem("shield-auth-user");
  };

  const [activeTab, setActiveTab] = useState("Dashboard");
  const [activeSettingsTab, setActiveSettingsTab] = useState("الملف الشخصي");
  const [networkView, setNetworkView] = useState("graph");
  const [targetsView, setTargetsView] = useState("table");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("الكل");
  const [targets, setTargets] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Settings State
  const [settings, setSettings] = useState({
    profile: {
      name: "المحقق الرئيسي",
      email: "hq-ops@falcon.intel",
      badgeNumber: "INTEL-77-90",
      rank: "مقدم"
    },
    security: {
      tfa: true,
      encryption: true,
      autoLock: 15,
      sessionLog: true
    },
    notifications: {
      emailAlerts: true,
      pushEnabled: true,
      frequency: "instant",
      dangerOnly: true
    },
    appearance: {
      theme: "dark",
      primaryColor: "red",
      density: "comfortable"
    }
  });

  const updateSetting = (section: string, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...(prev as any)[section],
        [key]: value
      }
    }));
  };

  useEffect(() => {
    if (user) {
      setSettings(prev => ({
        ...prev,
        profile: {
          name: user.fullName,
          email: `${user.username}@intel.agency`,
          badgeNumber: user.badgeNumber || "N/A",
          rank: user.role
        }
      }));
    }
  }, [user]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [targetsRes, reportsRes, usersRes] = await Promise.all([
          fetch("/api/targets"),
          fetch("/api/reports"),
          fetch("/api/users")
        ]);
        const targetsData = await targetsRes.json();
        const reportsData = await reportsRes.json();
        const usersData = await usersRes.json();
        
        setTargets(targetsData);
        setReports(reportsData);
        setUsers(usersData);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const [selectedTarget, setSelectedTarget] = useState<any>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editTargetId, setEditTargetId] = useState<any | null>(null);
  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  const [reportTypeFilter, setReportTypeFilter] = useState("الكل");
  const [reportSearch, setReportSearch] = useState("");

  const deleteTarget = async (id: any) => {
    if (window.confirm("هل أنت متأكد من حذف هذا الملف نهائياً؟")) {
      try {
        await fetch(`/api/targets/${id}`, { method: "DELETE" });
        setTargets(prev => prev.filter(t => t.id !== id));
        if (selectedTarget?.id === id) setSelectedTarget(null);
      } catch (error) {
        console.error("Error deleting target:", error);
      }
    }
  };

  const startEditTarget = (target: any) => {
    setEditTargetId(target.id);
    setIsEditMode(true);
    setNewTarget({
      firstName: target.firstName || "",
      lastName: target.lastName || "",
      nickname: target.nickname || "",
      fatherName: target.fatherName || "",
      motherName: target.motherName || "",
      dob: target.dob || "",
      idNumber: target.idNumber || "",
      eduLevel: target.eduLevel || "",
      job: target.job || "",
      address: target.address || target.location || "",
      usualPlaces: target.usualPlaces || "",
      criminalRole: target.role || "مروج",
      judicialStatus: target.status || "مطلوب للعدالة",
      priorConvictions: target.priorConvictions || "",
      network: target.network || "",
      danger: target.danger || "متوسط",
      relationships: target.relationships || [],
      legalCases: target.legalCases || []
    });
    setActiveTab("AddTarget");
  };
 
  const links = useMemo(() => {
    const allLinks: any[] = [];
    targets.forEach(target => {
      if (target.relationships) {
        target.relationships.forEach((rel: any) => {
          allLinks.push({
            source: target.id,
            target: rel.targetId,
            type: rel.type
          });
        });
      }
    });
    return allLinks;
  }, [targets]);

  const deleteRelationship = async (sourceId: any, targetId: any) => {
    const updatedTargets = targets.map(t => {
      if (t.id === sourceId) {
        return {
          ...t,
          relationships: t.relationships?.filter((r: any) => r.targetId !== targetId)
        };
      }
      return t;
    });

    const targetToUpdate = updatedTargets.find(t => t.id === sourceId);
    if (targetToUpdate) {
      try {
        await fetch(`/api/targets/${sourceId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(targetToUpdate)
        });
        setTargets(updatedTargets);
      } catch (error) {
        console.error("Error updating relationship:", error);
      }
    }
  };

  const [newTarget, setNewTarget] = useState({
    firstName: "",
    lastName: "",
    nickname: "",
    fatherName: "",
    motherName: "",
    dob: "",
    idNumber: "",
    eduLevel: "",
    job: "",
    address: "",
    usualPlaces: "",
    criminalRole: "مروج",
    judicialStatus: "مطلوب للعدالة",
    priorConvictions: "",
    network: "",
    danger: "متوسط",
    relationships: [] as { targetId: number; type: string }[],
    legalCases: [] as { caseNumber: string; unit: string; subject: string }[]
  });

  const [tempRel, setTempRel] = useState({ sourceId: 0, targetId: 0, type: "توريد مخدرات" });
  const [tempCase, setTempCase] = useState({ caseNumber: "", unit: "", subject: "" });

  const filteredTargets = useMemo(() => {
    return targets.filter((target) => {
      const targetName = target.name || "";
      const matchesSearch = targetName.includes(search);
      const matchesStatus = statusFilter === "الكل" || target.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter, targets]);

  const handleAddTarget = async () => {
    if (!newTarget.firstName || !newTarget.lastName) return;

    const fullName = `${newTarget.firstName} ${newTarget.lastName}`;
    const targetData = { 
      ...newTarget, 
      name: fullName, 
      status: newTarget.judicialStatus,
      role: newTarget.criminalRole,
      location: newTarget.address,
      activity: "الآن" 
    };

    try {
      if (isEditMode && editTargetId !== null) {
        const res = await fetch(`/api/targets/${editTargetId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(targetData)
        });
        const updated = await res.json();
        setTargets(prev => prev.map(t => t.id === editTargetId ? updated : t));
        setIsEditMode(false);
        setEditTargetId(null);
      } else {
        const res = await fetch("/api/targets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(targetData)
        });
        const created = await res.json();
        setTargets([...targets, created]);
      }

      setNewTarget({
        firstName: "",
        lastName: "",
        nickname: "",
        fatherName: "",
        motherName: "",
        dob: "",
        idNumber: "",
        eduLevel: "",
        job: "",
        address: "",
        usualPlaces: "",
        criminalRole: "مروج",
        judicialStatus: "مطلوب للعدالة",
        priorConvictions: "",
        network: "",
        danger: "متوسط",
        relationships: [],
        legalCases: []
      });
      setActiveTab("Targets");
    } catch (error) {
      console.error("Error saving target:", error);
    }
  };

  const deleteReport = async (id: any) => {
    if (window.confirm("هل أنت متأكد من حذف هذا التقرير؟")) {
      try {
        await fetch(`/api/reports/${id}`, { method: "DELETE" });
        setReports(prev => prev.filter(r => r.id !== id));
      } catch (error) {
        console.error("Error deleting report:", error);
      }
    }
  };

  const handleCreateReport = async () => {
    const newReport = {
      title: "تقرير جديد " + (reports.length + 1),
      date: new Date().toISOString().split('T')[0],
      type: "ميداني",
      status: "سري",
      author: "المسؤول الحالي"
    };

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newReport)
      });
      const created = await res.json();
      setReports([created, ...reports]);
    } catch (error) {
      console.error("Error creating report:", error);
    }
  };

  const ageDistribution = useMemo(() => {
    const buckets = [
      { name: "18-25", value: 0 },
      { name: "26-35", value: 0 },
      { name: "36-50", value: 0 },
      { name: "50+", value: 0 },
    ];

    targets.forEach(t => {
      if (!t.dob) return;
      const birthYear = new Date(t.dob).getFullYear();
      const age = new Date().getFullYear() - birthYear;
      
      if (age <= 25) buckets[0].value++;
      else if (age <= 35) buckets[1].value++;
      else if (age <= 50) buckets[2].value++;
      else buckets[3].value++;
    });

    return buckets;
  }, [targets]);

  const eduDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    targets.forEach(t => {
      const level = t.eduLevel || "غير مصنف";
      counts[level] = (counts[level] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [targets]);

  const locationDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    targets.forEach(t => {
      const loc = t.location || "غير محدد";
      counts[loc] = (counts[loc] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [targets]);


  const filteredReports = useMemo(() => {
    return reports.filter(r => {
      const matchesSearch = r.title.toLowerCase().includes(reportSearch.toLowerCase()) || 
                           r.author.toLowerCase().includes(reportSearch.toLowerCase());
      const matchesType = reportTypeFilter === "الكل" || r.type === reportTypeFilter;
      return matchesSearch && matchesType;
    });
  }, [reports, reportSearch, reportTypeFilter]);

  const menuItems = [
    { name: "لوحة التحكم", id: "Dashboard", icon: LayoutDashboard },
    { name: "المتورطين", id: "Targets", icon: Target },
    { name: "الشبكات", id: "Networks", icon: Share2 },
    { name: "خريطة العمليات", id: "Map", icon: Globe },
    { name: "التحليلات", id: "Analytics", icon: Activity },
    { name: "التقارير", id: "Reports", icon: FileText },
    { name: "إضافة ملف", id: "AddTarget", icon: User },
    { name: "الإعدادات", id: "Settings", icon: Settings },
  ];

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-red-500/30">
      {/* HEADER */}
      <header className="sticky top-0 z-40 h-20 border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl px-4 lg:px-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-600 flex items-center justify-center shadow-lg shadow-red-500/20">
            <ShieldAlert className="text-white w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">درع مكافحة المخدرات</h1>
            <p className="text-[10px] uppercase tracking-[0.3em] text-red-500 font-bold">Anti-Drug Shield v2.0</p>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-4">
          <div className="relative">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="البحث في قاعدة البيانات..."
              className="w-80 h-11 pr-11 pl-4 rounded-xl bg-slate-900 border border-slate-800 text-sm focus:outline-none focus:border-red-500 transition-all shadow-inner"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-11 px-4 rounded-xl bg-slate-900 border border-slate-800 text-sm focus:outline-none focus:border-red-500"
          >
            <option>الكل</option>
            <option>مطلوب للعدالة</option>
            <option>قيد الإيقاف</option>
            <option>تحت المراقبة</option>
          </select>

          <button 
            onClick={() => setActiveTab("AddTarget")}
            className="h-11 px-6 rounded-xl bg-red-600 hover:bg-red-500 transition-all font-bold text-sm flex items-center gap-2 shadow-lg shadow-red-500/20"
          >
            <Plus className="w-4 h-4" />
            إضافة مشتبه به
          </button>

          <button className="w-11 h-11 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center relative hover:bg-slate-800 transition-all">
            <Bell className="w-5 h-5 text-slate-400" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-slate-900" />
          </button>

          <button 
            onClick={handleLogout}
            className="h-11 px-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-400 hover:text-red-400 hover:border-red-500/30 transition-all flex items-center gap-2"
          >
            <Lock className="w-4 h-4" />
            خروج
          </button>
        </div>
      </header>

      <div className="flex h-[calc(100vh-80px)] overflow-hidden">
        {/* SIDEBAR */}
        <aside className="hidden lg:flex w-24 hover:w-64 transition-all duration-300 bg-slate-950 border-l border-slate-800 flex-col p-4 gap-2 group">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`
                flex items-center gap-4 px-3 py-3 rounded-xl transition-all
                ${activeTab === item.id ? "bg-red-600 text-white" : "text-slate-400 hover:bg-slate-900 hover:text-white"}
              `}
            >
              <item.icon className="w-6 h-6 shrink-0" />
              <span className="opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap font-medium text-sm">
                {item.name}
              </span>
            </button>
          ))}
          
          <div className="mt-auto p-4 rounded-2xl bg-red-500/5 border border-red-500/10 opacity-0 group-hover:opacity-100 transition-all">
            <h4 className="text-xs font-bold text-red-400 mb-2 uppercase tracking-tighter text-center italic">نظام آمن ومحمي</h4>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-900/20">
          <AnimatePresence mode="wait">
            {activeTab === "Dashboard" && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                {/* STATS OVERVIEW */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {[
                    { title: "إجمالي المشتبه بهم", value: targets.length, color: "text-blue-400" },
                    { title: "مطلوبين للعدالة", value: targets.filter(t => t.status === "مطلوب للعدالة").length, color: "text-red-400" },
                    { title: "قيد التحقيق", value: targets.filter(t => t.status === "قيد الإيقاف").length, color: "text-emerald-400" },
                    { title: "نقاط توزيع نشطة", value: "27", color: "text-amber-400" },
                  ].map((stat, i) => (
                    <div key={i} className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl backdrop-blur-sm">
                      <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500 mb-4">{stat.title}</p>
                      <h3 className={`text-4xl font-black ${stat.color}`}>{stat.value}</h3>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  {/* RECENT TARGETS LIST */}
                  <div className="xl:col-span-2 space-y-4">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                      <Users className="w-5 h-5 text-red-500" />
                      المتورطين المرصودين حديثاً
                    </h2>
                    {filteredTargets.map((target) => (
                      <motion.div
                        layout
                        key={target.id}
                        onClick={() => setSelectedTarget(target)}
                        className="group bg-slate-900/50 border border-slate-800 p-5 rounded-3xl hover:border-red-500/30 transition-all cursor-pointer"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center text-xl font-bold text-slate-400">
                              {target.name?.charAt(0) || "?"}
                            </div>
                            <div>
                              <h4 className="font-bold text-lg text-white group-hover:text-red-400 transition-colors">
                                {target.name} {target.nickname && <span className="text-sm text-slate-500 font-medium">({target.nickname})</span>}
                              </h4>
                              <p className="text-sm text-slate-400 flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${target.status === "مطلوب للعدالة" ? "bg-red-500" : "bg-emerald-500"}`} />
                                {target.role} • {target.location}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 max-w-[200px]">
                             {target.relationships && target.relationships.length > 0 ? (
                                target.relationships.slice(0, 2).map((rel: any, i: number) => {
                                  const related = targets.find(t => t.id === rel.targetId);
                                  return (
                                    <span key={i} className="px-2 py-0.5 rounded-lg text-[9px] font-bold bg-red-500/10 text-red-400 border border-red-500/20">
                                      {related?.name} ({rel.type})
                                    </span>
                                  );
                                })
                             ) : (
                               <span className="px-3 py-1 rounded-lg text-[10px] font-bold bg-slate-800 text-slate-500 border border-slate-700 italic">
                                 لا توجد علاقات
                               </span>
                             )}
                             {target.relationships && target.relationships.length > 2 && (
                               <span className="text-[9px] text-slate-500">+{target.relationships.length - 2}</span>
                             )}
                             <button 
                               onClick={(e) => {
                                 e.stopPropagation();
                                 deleteTarget(target.id);
                               }}
                               className="p-2 rounded-lg bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all"
                               title="حذف الملف"
                             >
                                <Trash2 className="w-5 h-5" />
                             </button>
                             <button className="p-2 rounded-lg bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all">
                               <ShieldAlert className="w-5 h-5" />
                             </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* SIDE PANELS */}
                  <div className="space-y-6">
                    {/* CRITICAL ALERTS */}
                    <div className="bg-red-500/5 border border-red-500/20 rounded-3xl p-6">
                      <h3 className="text-red-400 font-bold mb-4 flex items-center gap-2">
                        <Flag className="w-4 h-4" />
                        بلاغات ترويج نشطة
                      </h3>
                      <div className="space-y-3">
                        <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/10 text-xs">
                          <p className="text-red-200 font-medium">رصد عملية تسليم مشبوهة بجهة القصرين</p>
                          <p className="text-red-400/60 mt-1">منذ 2 دقيقة</p>
                        </div>
                        <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700 text-xs text-slate-400">
                          لا توجد بلاغات فورية حالياً
                        </div>
                      </div>
                    </div>

                    {/* REAL OPERATIONAL MAP PREVIEW */}
                    <div 
                      onClick={() => setActiveTab("Map")}
                      className="bg-slate-900 border border-slate-800 rounded-3xl h-64 relative overflow-hidden group cursor-pointer shadow-lg hover:border-red-500/50 transition-all"
                    >
                      <div className="absolute inset-0 z-10 pointer-events-none bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60" />
                      
                      <div className="absolute inset-0 scale-125 filter blur-[1px] group-hover:blur-0 transition-all duration-700">
                        <TunisiaMap targets={targets.slice(0, 5)} />
                      </div>

                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center gap-3 z-20">
                        <motion.div
                          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                          transition={{ repeat: Infinity, duration: 2 }}
                        >
                          <MapPin className="w-10 h-10 text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.6)]" />
                        </motion.div>
                        <h4 className="font-black text-white uppercase tracking-widest text-sm">خريطة العمليات النشطة</h4>
                        <button className="px-4 py-2 bg-red-600/90 text-[10px] font-black text-white rounded-lg backdrop-blur-md border border-red-500/50 hover:bg-red-500 transition-all">
                          دخول المنطقة التكتيكية
                        </button>
                      </div>
                      
                      <div className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800 z-30 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                        <span className="text-[9px] font-bold text-slate-300">نظام التعقب مفعل</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "Networks" && (
              <motion.div
                key="networks"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="h-full flex flex-col gap-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold">شبكة العلاقات الإجرامية</h2>
                    <p className="text-sm text-slate-400">تحليل الروابط التفاعلية الموثقة بين العناصر المشبوهة والشبكات المرتبطة</p>
                  </div>
                    <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
                      <button 
                        onClick={() => setNetworkView("graph")}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${networkView === "graph" ? "bg-red-600 text-white shadow-lg shadow-red-500/20" : "text-slate-500 hover:text-slate-300"}`}
                      >
                        مخطط شبكي
                      </button>
                      <button 
                        onClick={() => setNetworkView("map")}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${networkView === "map" ? "bg-red-600 text-white shadow-lg shadow-red-500/20" : "text-slate-500 hover:text-slate-300"}`}
                      >
                        خريطة الميدان
                      </button>
                      <button 
                        onClick={() => setNetworkView("table")}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${networkView === "table" ? "bg-red-600 text-white shadow-lg shadow-red-500/20" : "text-slate-500 hover:text-slate-300"}`}
                      >
                        جدول العلاقات
                      </button>
                    </div>
                </div>

                {/* Relationship Builder Panel */}
                <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl backdrop-blur-md">
                   <div className="flex flex-wrap items-end gap-6" dir="rtl">
                      <div className="flex-1 min-w-[200px]">
                        <label className="block text-[10px] text-slate-500 mb-2 uppercase font-bold tracking-wider">من (العنصر الأول)</label>
                        <select 
                          value={tempRel.sourceId}
                          onChange={(e) => setTempRel({...tempRel, sourceId: parseInt(e.target.value)})}
                          className="w-full h-11 bg-slate-800 border border-slate-700 rounded-xl px-4 text-xs focus:outline-none focus:border-red-500 appearance-none text-right text-white"
                        >
                          <option value="0">إختر شخصاً...</option>
                          {targets.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center justify-center p-3 text-slate-600">
                        <Share2 className="w-5 h-5" />
                      </div>

                      <div className="flex-1 min-w-[200px]">
                        <label className="block text-[10px] text-slate-500 mb-2 uppercase font-bold tracking-wider">إلى (العنصر الثاني)</label>
                        <select 
                          value={tempRel.targetId}
                          onChange={(e) => setTempRel({...tempRel, targetId: parseInt(e.target.value)})}
                          className="w-full h-11 bg-slate-800 border border-slate-700 rounded-xl px-4 text-xs focus:outline-none focus:border-red-500 appearance-none text-right text-white"
                        >
                          <option value="0">إختر شخصاً...</option>
                          {targets.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="w-full md:w-48">
                        <label className="block text-[10px] text-slate-500 mb-2 uppercase font-bold tracking-wider">نوع الصلة الميدانية</label>
                        <select 
                          value={tempRel.type}
                          onChange={(e) => setTempRel({...tempRel, type: e.target.value})}
                          className="w-full h-11 bg-slate-800 border border-slate-700 rounded-xl px-4 text-xs focus:outline-none focus:border-red-500 appearance-none text-right text-white"
                        >
                          <option>توريد مخدرات</option>
                          <option>توزيع تجزئة</option>
                          <option>غسيل أموال</option>
                          <option>تهريب عابر</option>
                          <option>نقاط تسليم</option>
                          <option>دفع إلكتروني</option>
                          <option>شريك إجرامي</option>
                          <option>وسيط اتصالي</option>
                        </select>
                      </div>

                      <button 
                        onClick={async () => {
                          if (tempRel.sourceId === 0 || tempRel.targetId === 0 || tempRel.sourceId === tempRel.targetId) return;
                          
                          const targetToUpdate = targets.find(t => t.id === tempRel.sourceId);
                          if (targetToUpdate) {
                            const updatedTarget = {
                              ...targetToUpdate,
                              relationships: [...(targetToUpdate.relationships || []), { targetId: tempRel.targetId, type: tempRel.type }]
                            };
                            
                            try {
                              const res = await fetch(`/api/targets/${tempRel.sourceId}`, {
                                method: "PUT",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify(updatedTarget)
                              });
                              const saved = await res.json();
                              setTargets(prev => prev.map(t => t.id === tempRel.sourceId ? saved : t));
                              setTempRel({ sourceId: 0, targetId: 0, type: "توريد مخدرات" });
                            } catch (error) {
                              console.error("Error creating relationship:", error);
                            }
                          }
                        }}
                        className="h-11 px-8 bg-red-600 hover:bg-red-500 text-white text-xs font-black rounded-xl transition-all shadow-lg shadow-red-500/20 active:scale-95"
                      >
                        ربط العناصر
                      </button>
                   </div>
                </div>
                
                <div className="flex-1 min-h-[600px]">
                  {networkView === "graph" ? (
                    <NetworkGraph targets={targets} links={links} />
                  ) : networkView === "map" ? (
                    <TunisiaMap targets={targets} />
                  ) : (
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
                      <table className="w-full text-right" dir="rtl">
                        <thead>
                          <tr className="bg-slate-800/50 border-b border-slate-800">
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">العنصر الأول</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">نوع العلاقة</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">العنصر الثاني</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-left">إجراءات</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                          {links.map((link, idx) => {
                            const sId = typeof link.source === 'object' ? (link.source as any).id : link.source;
                            const tId = typeof link.target === 'object' ? (link.target as any).id : link.target;
                            const sourceObj = targets.find(t => t.id === sId);
                            const targetObj = targets.find(t => t.id === tId);

                            return (
                              <tr key={idx} className="hover:bg-slate-800/30 transition-all text-sm group">
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-500">
                                      {sourceObj?.name?.charAt(0) || "?"}
                                    </div>
                                    <span className="text-white font-bold">{sourceObj?.name || "عنصر غير معروف"}</span>
                                  </div>
                                </td>
                                <td className="px-6 py-4 text-center">
                                  <span className="px-3 py-1 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 text-[10px] font-bold">
                                    {link.type}
                                  </span>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-500">
                                      {targetObj?.name?.charAt(0) || "?"}
                                    </div>
                                    <span className="text-white font-bold">{targetObj?.name || "عنصر غير معروف"}</span>
                                  </div>
                                </td>
                                <td className="px-6 py-4 text-left">
                                  <button 
                                    onClick={() => deleteRelationship(sId, tId)}
                                    className="p-2 rounded-lg bg-slate-800 text-slate-500 hover:bg-red-500/20 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100"
                                    title="حذف العلاقة"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                          {links.length === 0 && (
                            <tr>
                              <td colSpan={4} className="px-6 py-12 text-center text-slate-500 italic">
                                لا توجد روابط موثقة حالياً في النظام
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === "Targets" && (
              <motion.div
                key="targets"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold flex items-center gap-3">
                      <Target className="w-7 h-7 text-red-500" />
                      سجل المروجين والمستهلكين
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">قاعدة بيانات المتورطين في شبكة الزياني والارتباطات الجغرافية</p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
                      <button 
                        onClick={() => setTargetsView("table")}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${targetsView === "table" ? "bg-slate-700 text-white" : "text-slate-500 hover:text-slate-300"}`}
                      >
                        عرض القائمة
                      </button>
                      <button 
                        onClick={() => setTargetsView("map")}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${targetsView === "map" ? "bg-red-600 text-white shadow-lg shadow-red-500/20" : "text-slate-500 hover:text-slate-300"}`}
                      >
                        عرض الخريطة
                      </button>
                    </div>

                    <button 
                      onClick={() => setActiveTab("AddTarget")}
                      className="px-6 h-11 bg-red-600 hover:bg-red-500 text-white text-xs font-black rounded-xl transition-all shadow-lg shadow-red-500/20 flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      إضافة سجل جديد
                    </button>
                  </div>
                </div>

                {targetsView === "map" ? (
                  <div className="h-[700px]">
                    <TunisiaMap targets={filteredTargets} />
                  </div>
                ) : (
                  <div className="bg-slate-900/50 border border-slate-800 rounded-3xl overflow-hidden backdrop-blur-md">
                   <table className="w-full text-right">
                      <thead>
                        <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-500 text-xs uppercase tracking-widest">
                          <th className="px-6 py-4 font-bold">المتورط</th>
                          <th className="px-6 py-4 font-bold">الحالة</th>
                          <th className="px-6 py-4 font-bold">الدور</th>
                          <th className="px-6 py-4 font-bold">الشبكة</th>
                          <th className="px-6 py-4 font-bold">الموقع</th>
                          <th className="px-6 py-4 font-bold">الخطورة</th>
                          <th className="px-6 py-4 font-bold">الإجراءات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {filteredTargets.map((target) => (
                          <tr 
                            key={target.id} 
                            onClick={() => setSelectedTarget(target)}
                            className="hover:bg-slate-800/30 transition-all group cursor-pointer"
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-400">
                                  {target.name?.charAt(0) || "?"}
                                </div>
                                <div>
                                  <p className="font-bold text-white group-hover:text-red-400 transition-colors">
                                    {target.name} {target.nickname && <span className="text-[10px] text-slate-500 font-medium">({target.nickname})</span>}
                                  </p>
                                  <p className="text-[10px] text-slate-500">{target.nationality}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded-md text-[10px] font-bold ${
                                target.status === "مطلوب للعدالة" ? "bg-red-500/10 text-red-400 border border-red-500/20" : 
                                target.status === "قيد الإيقاف" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                                "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                              }`}>
                                {target.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-xs text-slate-300">{target.role}</td>
                            <td className="px-6 py-4">
                              <div className="flex flex-wrap gap-1 max-w-[200px]">
                                {target.relationships && target.relationships.length > 0 ? (
                                  target.relationships.map((rel: any, i: number) => {
                                    const related = targets.find(t => t.id === rel.targetId);
                                    return (
                                      <span key={i} className="text-[9px] bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700 text-slate-300">
                                        {related?.name} ({rel.type})
                                      </span>
                                    );
                                  })
                                ) : (
                                  <span className="text-[10px] text-slate-500 italic">بدون روابط</span>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-xs text-slate-300 truncate max-w-[120px]">{target.location}</td>
                            <td className="px-6 py-4">
                               <div className="flex items-center gap-2">
                                  <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                     <div 
                                      className={`h-full rounded-full ${target.danger === "مرتفع" ? "bg-red-500 w-full" : target.danger === "متوسط" ? "bg-amber-500 w-2/3" : "bg-blue-500 w-1/3"}`} 
                                     />
                                  </div>
                               </div>
                            </td>
                            <td className="px-6 py-4">
                               <div className="flex items-center gap-2">
                                  <button className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400">
                                    <Eye className="w-4 h-4" />
                                  </button>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  startEditTarget(target);
                                }}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-400"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteTarget(target.id);
                                }}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                               </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                   </table>
                </div>
               )}
              </motion.div>
            )}

            {activeTab === "Map" && (
              <motion.div
                key="operational-map"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col gap-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold flex items-center gap-3">
                      <Globe className="w-7 h-7 text-red-500" />
                      خريطة العمليات الميدانية
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">التتبع الجغرافي النشط للعناصر والشبكات الميدانية في الوقت الحقيقي</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                      <span className="text-[10px] font-bold text-slate-300">رصد مباشر: {targets.length} عنصر</span>
                    </div>
                  </div>
                </div>
                <div className="flex-1 min-h-0 bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
                   <TunisiaMap targets={targets} />
                </div>
              </motion.div>
            )}

            {activeTab === "Analytics" && (
              <motion.div
                key="analytics"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-6"
              >
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold flex items-center gap-3">
                      <Activity className="w-7 h-7 text-red-500" />
                      مركز تحليلات رصد المخدرات والمحجوزات
                    </h2>
                    <div className="text-xs text-slate-500 bg-slate-900 px-3 py-1.5 rounded-full border border-slate-800">
                      آخر رصد: {new Date().toLocaleTimeString()}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                     {/* Geographic Distribution */}
                     <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                           <MapPin className="w-5 h-5 text-emerald-500" />
                           التوزيع الجغرافي للمتورطين (حسب الجهة)
                        </h3>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={locationDistribution} layout="vertical">
                              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={true} vertical={false} />
                              <XAxis type="number" stroke="#64748b" fontSize={10} hide />
                              <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={80} tickLine={false} axisLine={false} />
                              <Tooltip 
                                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', textAlign: 'right' }}
                                itemStyle={{ color: '#fff' }}
                              />
                              <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]} barSize={20} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                     </div>

                     {/* Age Distribution */}
                     <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                           <Clock className="w-5 h-5 text-blue-500" />
                           التوزيع الديمغرافي (حسب الفئات العمرية)
                        </h3>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={ageDistribution}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                              <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                              <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                              <Tooltip 
                                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                                itemStyle={{ color: '#fff' }}
                              />
                              <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                     </div>

                     {/* Education Distribution */}
                     <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                           <Database className="w-5 h-5 text-purple-500" />
                           تصنيف المتورطين حسب المستوى التعليمي
                        </h3>
                        <div className="h-64 flex items-center justify-center">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={eduDistribution}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                              >
                                {eduDistribution.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={[
                                    '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'
                                  ][index % 6]} />
                                ))}
                              </Pie>
                              <Tooltip 
                                 contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                          <div className="flex flex-col gap-2 pr-4 min-w-[120px]">
                             {eduDistribution.map((item, i) => (
                               <div key={i} className="flex items-center gap-2 text-[10px]">
                                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: [
                                    '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'
                                  ][i % 6] }} />
                                  <span className="text-slate-400 truncate max-w-[80px]">{item.name}</span>
                                  <span className="font-bold text-white ml-auto">{item.value}</span>
                               </div>
                             ))}
                          </div>
                        </div>
                     </div>
                  </div>
              </motion.div>
            )}

            {activeTab === "Reports" && (
              <motion.div
                key="reports"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-bold flex items-center gap-3">
                        <FileText className="w-7 h-7 text-red-500" />
                        الأرشيف والمستندات السرية
                      </h2>
                      <p className="text-slate-400 text-xs mt-1">إدارة وتحليل التقارير الاستخباراتية الميدانية والمالية</p>
                    </div>
                    <button 
                      onClick={handleCreateReport}
                      className="flex items-center gap-2 bg-red-600 hover:bg-red-500 px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-lg shadow-red-500/20 self-start md:self-auto"
                    >
                       <Plus className="w-4 h-4" />
                       إنشاء تقرير جديد
                    </button>
                  </div>

                  {/* Search & Filters */}
                  <div className="flex flex-wrap items-center gap-4 bg-slate-900/40 p-4 rounded-2xl border border-slate-800/50">
                     <div className="relative flex-1 min-w-[240px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input 
                          type="text" 
                          placeholder="ابحث في التقارير..." 
                          value={reportSearch}
                          onChange={(e) => setReportSearch(e.target.value)}
                          className="w-full h-11 bg-slate-800/50 border border-slate-700/50 rounded-xl pl-10 pr-4 text-xs focus:outline-none focus:border-red-500/50 transition-all text-right"
                        />
                     </div>
                     <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">النوع:</span>
                        <select 
                          value={reportTypeFilter}
                          onChange={(e) => setReportTypeFilter(e.target.value)}
                          className="h-11 bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 text-xs focus:outline-none focus:border-red-500/50 appearance-none min-w-[120px] text-right"
                        >
                           <option value="الكل">الكل</option>
                           <option value="ميداني">ميداني</option>
                           <option value="استخباراتي">استخباراتي</option>
                           <option value="مداهمة">مداهمة</option>
                           <option value="إحصائي">إحصائي</option>
                        </select>
                     </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                     {filteredReports.map((report) => (
                       <motion.div 
                        key={report.id} 
                        layout
                        whileHover={{ y: -4 }}
                        className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 hover:border-red-500/40 transition-all group relative overflow-hidden flex flex-col h-full"
                       >
                          {/* Intensity Indicator */}
                          <div className={`absolute top-0 right-0 w-1.5 h-full ${
                             report.priority === 'high' ? 'bg-red-500' : 
                             report.priority === 'medium' ? 'bg-amber-500' : 'bg-blue-500'
                          }`} />

                          <div className="flex items-start justify-between mb-4">
                             <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                                report.type === 'مداهمة' ? 'bg-red-500/10 text-red-400' :
                                report.type === 'استخباراتي' ? 'bg-purple-500/10 text-purple-400' :
                                'bg-blue-500/10 text-blue-400'
                             }`}>
                                {report.type === 'مداهمة' ? <ShieldAlert className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                             </div>
                             <div className="flex items-center gap-2">
                               <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wider uppercase ${
                                 report.status === "سري للغاية" ? "bg-red-600 text-white shadow-lg shadow-red-600/30" : 
                                 report.status === "سري" ? "bg-amber-500/20 text-amber-500 border border-amber-500/20" :
                                 "bg-slate-800 text-slate-400"
                               }`}>
                                 {report.status}
                               </span>
                             </div>
                          </div>
                          
                          <div className="flex-1">
                             <h3 className="font-bold text-white text-lg mb-3 leading-relaxed group-hover:text-red-400 transition-colors">
                               {report.title}
                             </h3>
                             <p className="text-slate-400 text-xs line-clamp-3 mb-6 leading-relaxed">
                                {report.content || "لا يوجد محتوى معاينة متاح لهذا التقرير حالياً."}
                             </p>
                          </div>

                          <div className="grid grid-cols-2 gap-4 pb-6 border-b border-slate-800/50 mb-6">
                             <div className="space-y-1">
                                <p className="text-[10px] text-slate-500 uppercase tracking-tighter">التاريخ</p>
                                <p className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                   <Clock className="w-3.5 h-3.5 text-red-500/50" />
                                   {report.date}
                                </p>
                             </div>
                             <div className="space-y-1">
                                <p className="text-[10px] text-slate-500 uppercase tracking-tighter">المصدر</p>
                                <p className="text-xs font-bold text-slate-300 flex items-center gap-1.5 justify-end">
                                   {report.author}
                                   <User className="w-3.5 h-3.5 text-blue-500/50" />
                                </p>
                             </div>
                          </div>

                          <div className="flex gap-2">
                             <button className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-300 flex items-center justify-center gap-2 transition-all">
                                <Download className="w-4 h-4" />
                                استخراج PDF
                             </button>
                             <button 
                               onClick={() => setSelectedReport(report)}
                               className="flex-1 py-3 rounded-xl bg-red-600/10 hover:bg-red-600 text-[11px] font-bold text-red-400 hover:text-white flex items-center justify-center gap-2 transition-all"
                             >
                                <Eye className="w-4 h-4" />
                                معاينة آمنة
                             </button>
                          </div>

                          <button 
                             onClick={(e) => {
                               e.stopPropagation();
                               deleteReport(report.id);
                             }}
                             className="absolute top-4 left-4 p-2 rounded-lg bg-slate-900/50 text-slate-600 hover:bg-red-500 hover:text-white opacity-0 group-hover:opacity-100 transition-all border border-slate-800"
                          >
                             <Trash2 className="w-4 h-4" />
                          </button>
                       </motion.div>
                     ))}

                     {filteredReports.length === 0 && (
                        <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-600">
                           <div className="w-20 h-20 rounded-full bg-slate-800/50 flex items-center justify-center mb-4">
                              <Search className="w-8 h-8 opacity-20" />
                           </div>
                           <p className="font-bold">لا توجد تقارير تطابق البحث حالياً</p>
                           <button 
                              onClick={() => { setReportSearch(""); setReportTypeFilter("الكل"); }}
                              className="text-red-500 text-xs mt-2 underline"
                           >
                              إعادة ضبط الفلاتر
                           </button>
                        </div>
                     )}
                  </div>
              </motion.div>
            )}

            {activeTab === "AddTarget" && (
              <motion.div
                key="add-target"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold flex items-center gap-3">
                      <User className="w-7 h-7 text-red-500" />
                      إضافة ملف متورط / مشتبه به جديد
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">يرجى ملء كافة البيانات بدقة لضمان تكامل السجل الأمني</p>
                  </div>
                  <button 
                    onClick={() => setActiveTab("Dashboard")}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8 space-y-10 backdrop-blur-sm">
                  <div className="space-y-8 text-right" dir="rtl">
                    {/* Section 1: Personal Info */}
                    <div className="space-y-4">
                      <h4 className="text-sm font-bold text-red-500 flex items-center gap-2 border-r-4 border-red-500 pr-3">المعلومات الشخصية</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">الاسم</label>
                          <input 
                            value={newTarget.firstName}
                            onChange={(e) => setNewTarget({...newTarget, firstName: e.target.value})}
                            placeholder="الاسم الأول..."
                            className="w-full h-12 bg-slate-800 border border-slate-700 rounded-xl px-4 text-sm focus:outline-none focus:border-red-500 text-right transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">اللقب</label>
                          <input 
                            value={newTarget.lastName}
                            onChange={(e) => setNewTarget({...newTarget, lastName: e.target.value})}
                            placeholder="اللقب..."
                            className="w-full h-12 bg-slate-800 border border-slate-700 rounded-xl px-4 text-sm focus:outline-none focus:border-red-500 text-right transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">اسم الأب</label>
                          <input 
                            value={newTarget.fatherName}
                            onChange={(e) => setNewTarget({...newTarget, fatherName: e.target.value})}
                            placeholder="اسم الأب الكامل..."
                            className="w-full h-12 bg-slate-800 border border-slate-700 rounded-xl px-4 text-sm focus:outline-none focus:border-red-500 text-right transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">اسم الأم ولقبها</label>
                          <input 
                            value={newTarget.motherName}
                            onChange={(e) => setNewTarget({...newTarget, motherName: e.target.value})}
                            placeholder="الاسم واللقب..."
                            className="w-full h-12 bg-slate-800 border border-slate-700 rounded-xl px-4 text-sm focus:outline-none focus:border-red-500 text-right transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">الكنية (الشهرة)</label>
                          <input 
                            value={newTarget.nickname}
                            onChange={(e) => setNewTarget({...newTarget, nickname: e.target.value})}
                            placeholder="مثال: البارون، الذيب..."
                            className="w-full h-12 bg-slate-800 border border-slate-700 rounded-xl px-4 text-sm focus:outline-none focus:border-red-500 text-right transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">تاريخ الولادة</label>
                          <input 
                            type="date"
                            value={newTarget.dob}
                            onChange={(e) => setNewTarget({...newTarget, dob: e.target.value})}
                            className="w-full h-12 bg-slate-800 border border-slate-700 rounded-xl px-4 text-sm focus:outline-none focus:border-red-500 text-right transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-2 uppercase text-right">رقم الهوية (ب ت و / جواز سفر)</label>
                          <input 
                            value={newTarget.idNumber}
                            onChange={(e) => setNewTarget({...newTarget, idNumber: e.target.value})}
                            placeholder="الرقم التعريفي..."
                            className="w-full h-12 bg-slate-800 border border-slate-700 rounded-xl px-4 text-sm focus:outline-none focus:border-red-500 text-right transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 2: Professional & Location */}
                    <div className="space-y-4">
                      <h4 className="text-sm font-bold text-blue-500 flex items-center gap-2 border-r-4 border-blue-500 pr-3">المستوى والمهنة والإقامة</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-2 uppercase text-right">المستوى التعليمي</label>
                          <input 
                            value={newTarget.eduLevel}
                            onChange={(e) => setNewTarget({...newTarget, eduLevel: e.target.value})}
                            placeholder="المستوى الدراسي..."
                            className="w-full h-12 bg-slate-800 border border-slate-700 rounded-xl px-4 text-sm focus:outline-none focus:border-red-500 text-right transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-2 uppercase text-right">المهنة</label>
                          <input 
                            value={newTarget.job}
                            onChange={(e) => setNewTarget({...newTarget, job: e.target.value})}
                            placeholder="العمل الحالي..."
                            className="w-full h-12 bg-slate-800 border border-slate-700 rounded-xl px-4 text-sm focus:outline-none focus:border-red-500 text-right transition-all"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">العنوان الفعلي</label>
                          <input 
                            value={newTarget.address}
                            onChange={(e) => setNewTarget({...newTarget, address: e.target.value})}
                            placeholder="العنوان الكامل..."
                            className="w-full h-12 bg-slate-800 border border-slate-700 rounded-xl px-4 text-sm focus:outline-none focus:border-red-500 text-right transition-all"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">أماكن التردد عادة</label>
                          <textarea 
                            value={newTarget.usualPlaces}
                            onChange={(e) => setNewTarget({...newTarget, usualPlaces: e.target.value})}
                            placeholder="المقاهي، الأحياء، المدن..."
                            className="w-full h-24 bg-slate-800 border border-slate-700 rounded-xl p-4 text-sm focus:outline-none focus:border-red-500 text-right resize-none transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 3: Criminal Record */}
                    <div className="space-y-4">
                      <h4 className="text-sm font-bold text-amber-500 flex items-center gap-2 border-r-4 border-amber-500 pr-3">السوابق والوضعية الجنائية</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">الصفة الإجرامية</label>
                          <select 
                            value={newTarget.criminalRole}
                            onChange={(e) => setNewTarget({...newTarget, criminalRole: e.target.value})}
                            className="w-full h-12 bg-slate-800 border border-slate-700 rounded-xl px-4 text-sm focus:outline-none focus:border-red-500 appearance-none text-right transition-all"
                          >
                            <option>مروج</option>
                            <option>ناقل</option>
                            <option>مورد</option>
                            <option>وسيط</option>
                            <option>مستهلك</option>
                            <option>منسق</option>
                            <option>غسيل أموال</option>
                            <option>مزود (بارون)</option>
                          </select>
                        </div>
                    <div className="md:col-span-2 space-y-4">
                      <h4 className="text-sm font-bold text-slate-400 flex items-center gap-2 border-r-4 border-slate-700 pr-3">المحاضر والجهات المعنية</h4>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-950/50 p-5 rounded-2xl border border-slate-800">
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-1">رقم المحضر</label>
                          <input 
                            value={tempCase.caseNumber}
                            onChange={(e) => setTempCase({...tempCase, caseNumber: e.target.value})}
                            placeholder="000/2024"
                            className="w-full h-10 bg-slate-800 border border-slate-700 rounded-lg px-3 text-xs focus:outline-none focus:border-red-500 text-right"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-1">الوحدة الأمنية</label>
                          <input 
                            value={tempCase.unit}
                            onChange={(e) => setTempCase({...tempCase, unit: e.target.value})}
                            placeholder="فرقة مكافحة..."
                            className="w-full h-10 bg-slate-800 border border-slate-700 rounded-lg px-3 text-xs focus:outline-none focus:border-red-500 text-right"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-1">الموضوع</label>
                          <input 
                            value={tempCase.subject}
                            onChange={(e) => setTempCase({...tempCase, subject: e.target.value})}
                            placeholder="مسك وترويج..."
                            className="w-full h-10 bg-slate-800 border border-slate-700 rounded-lg px-3 text-xs focus:outline-none focus:border-red-500 text-right"
                          />
                        </div>
                        <div className="flex items-end">
                          <button 
                            onClick={() => {
                              if (!tempCase.caseNumber) return;
                              setNewTarget({
                                ...newTarget,
                                legalCases: [...newTarget.legalCases, tempCase]
                              });
                              setTempCase({ caseNumber: "", unit: "", subject: "" });
                            }}
                            type="button"
                            className="w-full h-10 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 rounded-lg text-xs font-bold transition-all border border-blue-500/20 flex items-center justify-center gap-2"
                          >
                            <Plus className="w-4 h-4" />
                            إضافة محضر
                          </button>
                        </div>
                      </div>

                      {/* Cases List */}
                      <div className="space-y-2">
                        {newTarget.legalCases.map((c, idx) => (
                          <div key={idx} className="flex items-center justify-between bg-slate-800/50 border border-slate-700 p-3 rounded-xl">
                            <div className="flex items-center gap-6 text-xs">
                              <div className="flex flex-col">
                                <span className="text-slate-500 text-[10px]">رقم المحضر</span>
                                <span className="text-white font-bold">{c.caseNumber}</span>
                              </div>
                              <div className="flex flex-col">
                                <span className="text-slate-500 text-[10px]">الوحدة</span>
                                <span className="text-slate-300">{c.unit}</span>
                              </div>
                              <div className="flex flex-col">
                                <span className="text-slate-500 text-[10px]">الموضوع</span>
                                <span className="text-slate-300">{c.subject}</span>
                              </div>
                            </div>
                            <button 
                              onClick={() => {
                                setNewTarget({
                                  ...newTarget,
                                  legalCases: newTarget.legalCases.filter((_, i) => i !== idx)
                                });
                              }}
                              className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all border border-red-500/10"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">الحالة القضائية</label>
                            <select 
                              value={newTarget.judicialStatus}
                              onChange={(e) => setNewTarget({...newTarget, judicialStatus: e.target.value})}
                              className="w-full h-12 bg-slate-800 border border-slate-700 rounded-xl px-4 text-sm focus:outline-none focus:border-red-500 appearance-none text-right transition-all"
                            >
                              <option>مطلوب للعدالة</option>
                              <option>قيد الإيقاف</option>
                              <option>تحت المراقبة</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">مستوى الخطورة</label>
                            <select 
                              value={newTarget.danger}
                              onChange={(e) => setNewTarget({...newTarget, danger: e.target.value})}
                              className="w-full h-12 bg-slate-800 border border-slate-700 rounded-xl px-4 text-sm focus:outline-none focus:border-red-500 appearance-none text-right transition-all"
                            >
                              <option>منخفض</option>
                              <option>متوسط</option>
                              <option>مرتفع</option>
                            </select>
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">السوابق العدلية</label>
                          <textarea 
                            value={newTarget.priorConvictions}
                            onChange={(e) => setNewTarget({...newTarget, priorConvictions: e.target.value})}
                            placeholder="السجل الجنائي السابق..."
                            className="w-full h-24 bg-slate-800 border border-slate-700 rounded-xl p-4 text-sm focus:outline-none focus:border-red-500 text-right resize-none transition-all"
                          />
                        </div>
                        <div className="md:col-span-2 space-y-4">
                            <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">شبكة العلاقات مع بقية المتورطين</label>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/50 p-4 rounded-2xl border border-slate-800">
                                <div className="md:col-span-1">
                                    <label className="block text-[10px] text-slate-500 mb-1">اختر الشخص</label>
                                    <select 
                                      value={tempRel.targetId}
                                      onChange={(e) => setTempRel({...tempRel, targetId: parseInt(e.target.value)})}
                                      className="w-full h-10 bg-slate-800 border border-slate-700 rounded-lg px-3 text-xs focus:outline-none focus:border-red-500 appearance-none text-right"
                                    >
                                      <option value="0">إختر من السجل...</option>
                                      {targets.map(t => (
                                        <option key={t.id} value={t.id}>{t.name}</option>
                                      ))}
                                    </select>
                                </div>
                                <div className="md:col-span-1">
                                    <label className="block text-[10px] text-slate-500 mb-1">نوع الصلة</label>
                                    <select 
                                      value={tempRel.type}
                                      onChange={(e) => setTempRel({...tempRel, type: e.target.value})}
                                      className="w-full h-10 bg-slate-800 border border-slate-700 rounded-lg px-3 text-xs focus:outline-none focus:border-red-500 appearance-none text-right"
                                    >
                                      <option>توريد</option>
                                      <option>توزيع</option>
                                      <option>نقل</option>
                                      <option>تخزين</option>
                                      <option>تمويل</option>
                                      <option>شريك</option>
                                      <option>وسيط</option>
                                      <option>مزود (بارون)</option>
                                    </select>
                                </div>
                                <div className="flex items-end">
                                    <button 
                                      onClick={() => {
                                        if (tempRel.targetId === 0) return;
                                        setNewTarget({
                                          ...newTarget,
                                          relationships: [...newTarget.relationships, tempRel]
                                        });
                                        setTempRel({ targetId: 0, type: "توريد" });
                                      }}
                                      type="button"
                                      className="w-full h-10 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold transition-all border border-slate-700"
                                    >
                                      إضافة علاقة +
                                    </button>
                                </div>
                            </div>

                            {/* Relationships List */}
                            <div className="flex flex-wrap gap-2">
                                {newTarget.relationships.map((rel, idx) => (
                                  <div key={idx} className="flex items-center gap-2 bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-xl">
                                    <span className="text-[10px] font-bold text-red-400">{rel.type}</span>
                                    <span className="text-xs text-white">{targets.find(t => t.id === rel.targetId)?.name}</span>
                                    <button 
                                      onClick={() => {
                                        setNewTarget({
                                          ...newTarget,
                                          relationships: newTarget.relationships.filter((_, i) => i !== idx)
                                        });
                                      }}
                                      className="text-slate-500 hover:text-red-500 p-0.5"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  </div>
                                ))}
                            </div>

                            <input 
                              value={newTarget.network}
                              onChange={(e) => setNewTarget({...newTarget, network: e.target.value})}
                              placeholder="اسم الخلية أو التنظيم (اختياري)..."
                              className="w-full h-12 bg-slate-800 border border-slate-700 rounded-xl px-4 text-sm focus:outline-none focus:border-red-500 text-right transition-all"
                            />
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                      <button 
                        onClick={() => {
                          handleAddTarget();
                        }}
                        className="flex-1 h-14 bg-red-600 hover:bg-red-500 text-white font-bold rounded-2xl shadow-xl shadow-red-500/20 transition-all flex items-center justify-center gap-3 active:scale-95"
                      >
                        {isEditMode ? <Edit className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                        {isEditMode ? "تحديث بيانات الملف الأمني" : "توثيق البيانات في السجل الأمني"}
                      </button>
                      <button 
                        onClick={() => setActiveTab("Dashboard")}
                        className="px-8 h-14 bg-slate-800 hover:bg-slate-700 text-slate-400 font-bold rounded-2xl transition-all"
                      >
                        إلغاء التعديل
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

                   {activeTab === "Settings" && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-6xl mx-auto space-y-8"
              >
                  <h2 className="text-2xl font-bold flex items-center gap-3">
                    <Settings className="w-7 h-7 text-red-500" />
                    تخصيص المنظومة والإعدادات المتقدمة
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                     <aside className="space-y-2">
                        {[
                          { name: 'الملف الشخصي', icon: User },
                          { name: 'الأمن والحماية', icon: Lock },
                          ...(user?.role === 'مدير النظام' ? [{ name: 'إدارة المستخدمين', icon: Users }] : []),
                          { name: 'قواعد البيانات', icon: Database },
                          { name: 'التنبيهات', icon: Bell },
                          { name: 'المظهر', icon: LayoutDashboard }
                        ].map((s, i) => (
                          <button 
                            key={i} 
                            onClick={() => setActiveSettingsTab(s.name)}
                            className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl text-sm font-bold transition-all ${activeSettingsTab === s.name ? "bg-red-600 text-white shadow-xl shadow-red-600/20 translate-x-2" : "text-slate-400 hover:bg-slate-900 hover:text-white"}`}
                          >
                             <s.icon className="w-5 h-5" />
                             {s.name}
                          </button>
                        ))}
                     </aside>

                     <div className="md:col-span-3 space-y-6">
                        <AnimatePresence mode="wait">
                          {activeSettingsTab === "الملف الشخصي" && (
                            <motion.div 
                              key="profile-st"
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -20 }}
                              className="bg-slate-900/50 border border-slate-800 rounded-[2.5rem] p-10 space-y-8 backdrop-blur-md"
                            >
                              <div className="flex items-center justify-between border-b border-white/5 pb-6">
                                <h3 className="font-black text-xl text-white">الملف الشخصي للمحقق</h3>
                                <div className="px-3 py-1 bg-red-500/10 text-red-500 text-[10px] font-black rounded-lg border border-red-500/20">حساب عملياتي نشط</div>
                              </div>
                              
                              <div className="flex flex-col md:flex-row items-center gap-10">
                                  <div className="group relative">
                                    <div className="w-32 h-32 rounded-[2.5rem] bg-slate-800 flex items-center justify-center border-4 border-slate-700 overflow-hidden shadow-2xl transition-transform group-hover:scale-105">
                                       <User className="w-12 h-12 text-slate-600" />
                                       <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                                          <Plus className="w-8 h-8 text-white" />
                                       </div>
                                    </div>
                                    <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-red-600 rounded-2xl border-4 border-slate-900 flex items-center justify-center shadow-lg">
                                       <Activity className="w-5 h-5 text-white" />
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 w-full">
                                     <div className="space-y-2">
                                        <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest px-1">الاسم الكامل</label>
                                        <input 
                                          value={settings.profile.name}
                                          onChange={(e) => updateSetting('profile', 'name', e.target.value)}
                                          className="w-full h-14 bg-slate-950/50 border border-slate-800 rounded-2xl px-6 text-sm text-white focus:border-red-500 outline-none transition-all shadow-inner" 
                                        />
                                     </div>
                                     <div className="space-y-2">
                                        <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest px-1">الرتبة</label>
                                        <select 
                                          value={settings.profile.rank}
                                          onChange={(e) => updateSetting('profile', 'rank', e.target.value)}
                                          className="w-full h-14 bg-slate-950/50 border border-slate-800 rounded-2xl px-6 text-sm text-white focus:border-red-500 outline-none appearance-none"
                                        >
                                           <option>ملازم أول</option>
                                           <option>نقيب</option>
                                           <option>رائد</option>
                                           <option>مقدم</option>
                                           <option>عقيد</option>
                                        </select>
                                     </div>
                                     <div className="space-y-2">
                                        <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest px-1">البريد العملياتي</label>
                                        <input 
                                          value={settings.profile.email}
                                          onChange={(e) => updateSetting('profile', 'email', e.target.value)}
                                          className="w-full h-14 bg-slate-950/50 border border-slate-800 rounded-2xl px-6 text-sm text-white focus:border-red-500 outline-none transition-all shadow-inner" 
                                        />
                                     </div>
                                     <div className="space-y-2">
                                        <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest px-1">الرقم المهني</label>
                                        <input 
                                           readOnly
                                           value={settings.profile.badgeNumber}
                                           className="w-full h-14 bg-slate-950/50 border border-slate-800 rounded-2xl px-6 text-sm text-slate-500 font-mono" 
                                        />
                                     </div>
                                  </div>
                              </div>
                            </motion.div>
                          )}

                          {activeSettingsTab === "الأمن والحماية" && (
                            <motion.div 
                              key="security-st"
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -20 }}
                              className="bg-slate-900/50 border border-slate-800 rounded-[2.5rem] p-10 space-y-10 backdrop-blur-md"
                            >
                              <div className="border-b border-white/5 pb-6">
                                <h3 className="font-black text-xl text-white">إعدادات الأمان السيبراني</h3>
                                <p className="text-slate-500 text-xs mt-2">قم بتخصيص بروتوكولات حماية بيانات المنظومة</p>
                              </div>

                              <div className="space-y-6">
                                  <div className="flex items-center justify-between p-6 bg-slate-950/50 rounded-3xl border border-white/5 group hover:border-red-500/20 transition-all">
                                     <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500">
                                           <ShieldAlert className="w-6 h-6" />
                                        </div>
                                        <div>
                                           <p className="text-sm font-black text-white">المصادقة ثنائية العامل (2FA)</p>
                                           <p className="text-xs text-slate-500">تأمين الولوج عبر رمز التحقق المباشر</p>
                                        </div>
                                     </div>
                                     <button 
                                        onClick={() => updateSetting('security', 'tfa', !settings.security.tfa)}
                                        className={`w-14 h-7 rounded-full relative p-1 transition-all duration-300 ${settings.security.tfa ? "bg-red-600" : "bg-slate-800"}`}
                                     >
                                        <div className={`w-5 h-5 bg-white rounded-full transition-all duration-300 shadow-lg ${settings.security.tfa ? "mr-7" : "mr-0"}`} />
                                     </button>
                                  </div>

                                  <div className="flex items-center justify-between p-6 bg-slate-950/50 rounded-3xl border border-white/5 group hover:border-blue-500/20 transition-all">
                                     <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-500">
                                           <Lock className="w-6 h-6" />
                                        </div>
                                        <div>
                                           <p className="text-sm font-black text-white">تشفير AES-256 للمستندات</p>
                                           <p className="text-xs text-slate-500">تشفير تلقائي لجميع التقارير المسجلة</p>
                                        </div>
                                     </div>
                                     <button 
                                        onClick={() => updateSetting('security', 'encryption', !settings.security.encryption)}
                                        className={`w-14 h-7 rounded-full relative p-1 transition-all duration-300 ${settings.security.encryption ? "bg-blue-600" : "bg-slate-800"}`}
                                     >
                                        <div className={`w-5 h-5 bg-white rounded-full transition-all duration-300 shadow-lg ${settings.security.encryption ? "mr-7" : "mr-0"}`} />
                                     </button>
                                  </div>

                                  <div className="flex items-center justify-between p-6 bg-slate-950/50 rounded-3xl border border-white/5">
                                     <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500">
                                           <Clock className="w-6 h-6" />
                                        </div>
                                        <div>
                                           <p className="text-sm font-black text-white">القفل التلقائي للجلسة</p>
                                           <p className="text-xs text-slate-500">خروج آمن بعد عدم النشاط (بالدقائق)</p>
                                        </div>
                                     </div>
                                     <select 
                                       value={settings.security.autoLock}
                                       onChange={(e) => updateSetting('security', 'autoLock', parseInt(e.target.value))}
                                       className="h-10 bg-slate-900 border border-slate-800 rounded-xl px-4 text-xs text-white outline-none"
                                     >
                                        <option value={5}>5 دقائق</option>
                                        <option value={15}>15 دقيقة</option>
                                        <option value={30}>30 دلقة</option>
                                        <option value={60}>60 دقيقة</option>
                                     </select>
                                  </div>
                              </div>
                            </motion.div>
                          )}

                          {activeSettingsTab === "إدارة المستخدمين" && (
                            <motion.div 
                              key="users-st"
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -20 }}
                              className="bg-slate-900/50 border border-slate-800 rounded-[2.5rem] p-10 space-y-10 backdrop-blur-md"
                            >
                              <div className="flex items-center justify-between border-b border-white/5 pb-6">
                                <div>
                                  <h3 className="font-black text-xl text-white">إدارة حسابات المنظومة</h3>
                                  <p className="text-slate-500 text-xs mt-1">إضافة، تعديل، وحذف صلاحيات الدخول للمستخدمين</p>
                                </div>
                                <button 
                                  onClick={() => {
                                    const username = window.prompt("إسم المستخدم الجديد:");
                                    const password = window.prompt("كلمة المرور:");
                                    const fullName = window.prompt("الإسم الكامل:");
                                    const role = window.prompt("الرتبة / الدور:");
                                    
                                    if (username && password && fullName && role) {
                                      fetch("/api/users", {
                                        method: "POST",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({ username, password, fullName, role, status: "active" })
                                      }).then(res => res.json())
                                        .then(newUser => setUsers([...users, newUser]));
                                    }
                                  }}
                                  className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white text-xs font-black rounded-xl transition-all shadow-lg shadow-red-600/20"
                                >
                                  إضافة مستخدم جديد
                                </button>
                              </div>

                              <div className="grid grid-cols-1 gap-4">
                                {users.map((u) => (
                                  <div key={u.id} className="group flex items-center justify-between p-6 bg-slate-950/50 rounded-3xl border border-white/5 hover:border-red-500/30 transition-all">
                                    <div className="flex items-center gap-6">
                                      <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-500">
                                        <User className="w-6 h-6" />
                                      </div>
                                      <div>
                                        <h4 className="font-black text-white">{u.fullName} <span className="text-slate-500 font-medium text-xs">(@{u.username})</span></h4>
                                        <div className="flex items-center gap-3 mt-1">
                                          <span className="px-2 py-0.5 rounded-md bg-red-500/10 text-red-400 text-[10px] font-black border border-red-500/20">{u.role}</span>
                                          <div className="flex items-center gap-1.5 ml-3">
                                            <div className={`w-1.5 h-1.5 rounded-full ${u.status === 'active' ? 'bg-emerald-500' : 'bg-slate-600'}`} />
                                            <span className="text-[10px] text-slate-500 font-bold uppercase">{u.status === 'active' ? 'نشط' : 'معطل'}</span>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                      <button 
                                        onClick={() => {
                                          const newPass = window.prompt("كلمة المرور الجديدة (اتركه فارغاً لعدم التغيير):");
                                          const newRole = window.prompt("الدور / الرتبة الجديدة:", u.role);
                                          const newStatus = window.prompt("الحالة (active/inactive):", u.status);
                                          
                                          const updateData: any = { role: newRole, status: newStatus };
                                          if (newPass) updateData.password = newPass;

                                          fetch(`/api/users/${u.id}`, {
                                            method: "PUT",
                                            headers: { "Content-Type": "application/json" },
                                            body: JSON.stringify(updateData)
                                          }).then(res => res.json())
                                            .then(updated => setUsers(users.map(user => user.id === u.id ? updated : user)));
                                        }}
                                        className="p-3 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-all"
                                      >
                                        <Edit className="w-4 h-4" />
                                      </button>
                                      <button 
                                        onClick={() => {
                                          if (window.confirm(`هل أنت متأكد من حذف حساب ${u.fullName}؟`)) {
                                            fetch(`/api/users/${u.id}`, { method: "DELETE" })
                                              .then(() => setUsers(users.filter(user => user.id !== u.id)));
                                          }
                                        }}
                                        className="p-3 rounded-xl bg-slate-800 text-slate-400 hover:text-red-500 transition-all"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                          )}

                          {activeSettingsTab === "قواعد البيانات" && (
                            <motion.div 
                              key="database-st"
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -20 }}
                              className="bg-slate-900/50 border border-slate-800 rounded-[2.5rem] p-10 space-y-10 backdrop-blur-md"
                            >
                              <div className="border-b border-white/5 pb-6">
                                <h3 className="font-black text-xl text-white">إدارة قواعد البيانات</h3>
                                <p className="text-slate-500 text-xs mt-2">التخزين الاحتياطي، المزامنة، وعمليات الصيانة</p>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div className="p-8 bg-slate-950/50 rounded-[2rem] border border-white/5 flex flex-col items-center text-center gap-4">
                                     <div className="w-16 h-16 bg-emerald-500/10 rounded-[1.5rem] flex items-center justify-center text-emerald-500">
                                        <Download className="w-8 h-8" />
                                     </div>
                                     <div>
                                        <h4 className="font-black text-white mb-2">نسخة احتياطية (Backup)</h4>
                                        <p className="text-xs text-slate-500 leading-relaxed">تصدير كامل بيانات المتورطين والتقارير في ملف مشفر بصيغة JSON لضمان عدم الضياع.</p>
                                     </div>
                                     <button className="mt-4 px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl transition-all shadow-lg shadow-emerald-600/20">بدء التصدير الآن</button>
                                  </div>

                                  <div className="p-8 bg-slate-950/50 rounded-[2rem] border border-white/5 flex flex-col items-center text-center gap-4">
                                     <div className="w-16 h-16 bg-amber-500/10 rounded-[1.5rem] flex items-center justify-center text-amber-500">
                                        <Activity className="w-8 h-8" />
                                     </div>
                                     <div>
                                        <h4 className="font-black text-white mb-2">ضغط السجلات والأرشفة</h4>
                                        <p className="text-xs text-slate-500 leading-relaxed">تنظيف الملفات المؤقتة وأرشفة التقارير القديمة لتحسين سرعة استجابة المنظومة.</p>
                                     </div>
                                     <button className="mt-4 px-8 py-3 bg-amber-600 hover:bg-amber-500 text-white text-xs font-black rounded-xl transition-all shadow-lg shadow-amber-600/20">تحسين الأداء</button>
                                  </div>
                              </div>

                              <div className="p-6 bg-red-500/5 rounded-3xl border border-red-500/20 flex items-center justify-between">
                                 <div className="flex items-center gap-4">
                                    <Trash2 className="w-6 h-6 text-red-500" />
                                    <div>
                                       <p className="text-sm font-black text-red-400">تطهير قاعدة البيانات الفورية</p>
                                       <p className="text-[10px] text-red-400/60">حذف كافة الملفات من الواجهة الحالية (لا يحذف من السيرفر)</p>
                                    </div>
                                 </div>
                                 <button 
                                  onClick={() => {
                                    if(window.confirm('سيتم تصفير القائمة الظاهرة أمامك، هل أنت متأكد؟')) {
                                      setTargets([]);
                                    }
                                  }}
                                  className="px-6 py-2 bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white text-[10px] font-black rounded-lg transition-all border border-red-500/20"
                                 >
                                    تأكيد المسح
                                 </button>
                              </div>
                            </motion.div>
                          )}

                          {activeSettingsTab === "التنبيهات" && (
                            <motion.div 
                              key="notifications-st"
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -20 }}
                              className="bg-slate-900/50 border border-slate-800 rounded-[2.5rem] p-10 space-y-10 backdrop-blur-md"
                            >
                              <div className="border-b border-white/5 pb-6">
                                <h3 className="font-black text-xl text-white">مركز الإشعارات والتنبيهات</h3>
                                <p className="text-slate-500 text-xs mt-2">إدارة القنوات الاستقبالية للبلاغات الفورية</p>
                              </div>

                              <div className="space-y-6">
                                 <div className="flex items-center justify-between py-2">
                                    <div>
                                       <p className="text-sm font-black">تنبيهات البريد الإلكتروني</p>
                                       <p className="text-xs text-slate-500">إرسال موجز يومي بالعمليات الجديدة</p>
                                    </div>
                                    <button 
                                        onClick={() => updateSetting('notifications', 'emailAlerts', !settings.notifications.emailAlerts)}
                                        className={`w-14 h-7 rounded-full relative p-1 transition-all duration-300 ${settings.notifications.emailAlerts ? "bg-red-600" : "bg-slate-800"}`}
                                     >
                                        <div className={`w-5 h-5 bg-white rounded-full transition-all duration-300 shadow-lg ${settings.notifications.emailAlerts ? "mr-7" : "mr-0"}`} />
                                     </button>
                                 </div>
                                 <div className="flex items-center justify-between py-2">
                                    <div>
                                       <p className="text-sm font-black">إشعارات المنصة الفورية (Push)</p>
                                       <p className="text-xs text-slate-500">رصد التغييرات الميدانية لحظياً</p>
                                    </div>
                                    <button 
                                        onClick={() => updateSetting('notifications', 'pushEnabled', !settings.notifications.pushEnabled)}
                                        className={`w-14 h-7 rounded-full relative p-1 transition-all duration-300 ${settings.notifications.pushEnabled ? "bg-red-600" : "bg-slate-800"}`}
                                     >
                                        <div className={`w-5 h-5 bg-white rounded-full transition-all duration-300 shadow-lg ${settings.notifications.pushEnabled ? "mr-7" : "mr-0"}`} />
                                     </button>
                                 </div>
                                 <div className="flex items-center justify-between py-2 border-t border-white/5 pt-6">
                                    <div>
                                       <p className="text-sm font-black text-red-400">بلاغات العناصر عالية الخطورة فقط</p>
                                       <p className="text-xs text-slate-500">تجاهل العناصر متوسطة ومنخفضة الخطورة في التنبيهات</p>
                                    </div>
                                    <button 
                                        onClick={() => updateSetting('notifications', 'dangerOnly', !settings.notifications.dangerOnly)}
                                        className={`w-14 h-7 rounded-full relative p-1 transition-all duration-300 ${settings.notifications.dangerOnly ? "bg-slate-700" : "bg-slate-900 shadow-inner"}`}
                                     >
                                        <div className={`w-5 h-5 bg-white rounded-full transition-all duration-300 shadow-lg ${settings.notifications.dangerOnly ? "mr-7" : "mr-0"}`} />
                                     </button>
                                 </div>
                              </div>
                            </motion.div>
                          )}

                          {activeSettingsTab === "المظهر" && (
                            <motion.div 
                              key="appearance-st"
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -20 }}
                              className="bg-slate-900/50 border border-slate-800 rounded-[2.5rem] p-10 space-y-10 backdrop-blur-md"
                            >
                              <div className="border-b border-white/5 pb-6">
                                <h3 className="font-black text-xl text-white">تخصيص الواجهة (المظهر)</h3>
                                <p className="text-slate-500 text-xs mt-2">تحسين راحة العين وسرعة الوصول للبيانات</p>
                              </div>

                              <div className="space-y-8">
                                 <div>
                                    <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest mb-4">اللون المميز (Primary Accent)</p>
                                    <div className="flex gap-4">
                                       {['red', 'blue', 'emerald', 'purple', 'amber'].map((color) => (
                                          <button 
                                            key={color}
                                            onClick={() => updateSetting('appearance', 'primaryColor', color)}
                                            className={`w-12 h-12 rounded-2xl transition-all border-4 ${
                                              settings.appearance.primaryColor === color ? "border-white scale-110 shadow-xl" : "border-transparent opacity-60 hover:opacity-100"
                                            } ${
                                              color === 'red' ? 'bg-red-600' :
                                              color === 'blue' ? 'bg-blue-600' :
                                              color === 'emerald' ? 'bg-emerald-600' :
                                              color === 'purple' ? 'bg-purple-600' : 'bg-amber-600'
                                            }`} 
                                          />
                                       ))}
                                    </div>
                                 </div>

                                 <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                       <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">تسمية العناصر</p>
                                       <div className="flex bg-slate-950/50 p-1 rounded-2xl border border-slate-800">
                                          <button 
                                             onClick={() => updateSetting('appearance', 'density', 'comfortable')}
                                             className={`flex-1 py-3 text-[10px] font-black rounded-xl transition-all ${settings.appearance.density === 'comfortable' ? "bg-slate-800 text-white shadow-lg" : "text-slate-500 hover:text-slate-400"}`}
                                          >
                                             مريحة
                                          </button>
                                          <button 
                                             onClick={() => updateSetting('appearance', 'density', 'compact')}
                                             className={`flex-1 py-3 text-[10px] font-black rounded-xl transition-all ${settings.appearance.density === 'compact' ? "bg-slate-800 text-white shadow-lg" : "text-slate-500 hover:text-slate-400"}`}
                                          >
                                             مدمجة
                                          </button>
                                       </div>
                                    </div>
                                 </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div className="flex gap-4">
                           <button 
                            onClick={async () => {
                              if (user) {
                                try {
                                  const response = await fetch(`/api/users/${user.id}`, {
                                    method: "PUT",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ fullName: settings.profile.name, role: settings.profile.rank })
                                  });
                                  if (response.ok) {
                                    const updatedUser = await response.json();
                                    setUser(updatedUser);
                                    localStorage.setItem("user", JSON.stringify(updatedUser));
                                    alert('تم حفظ كافة الإعدادات بنجاح في السجل الفني المركزي للمنظومة.');
                                  } else {
                                    alert('فشل الاتصال بالخادم الرئيسي. تم حفظ التغييرات محلياً في المتصفح فقط.');
                                  }
                                } catch (e) {
                                  alert('خطأ في الشبكة. تم تأمين الإعدادات في الذاكرة المؤقتة للمتصفح.');
                                }
                              } else {
                                alert('تم حفظ كافة الإعدادات بنجاح في السجل المحلي للمنظومة.');
                              }
                            }}
                            className="flex-1 h-14 bg-red-600 hover:bg-red-500 text-white font-black rounded-2xl transition-all shadow-xl shadow-red-600/20 active:scale-95"
                           >
                            حفظ كافة التغييرات العملياتية
                           </button>
                           <button 
                            onClick={() => setActiveTab("Dashboard")}
                            className="px-10 h-14 bg-slate-800 hover:bg-slate-700 text-slate-400 font-bold rounded-2xl transition-all"
                           >
                            إلغاء
                           </button>
                        </div>
                     </div>
                  </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* REPORT DETAIL MODAL */}
      <AnimatePresence>
        {selectedReport && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedReport(null)}
              className="absolute inset-0 bg-black/85 backdrop-blur-lg"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-[2.5rem] p-0 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col font-sans"
            >
              <div className={`p-8 ${
                selectedReport.status === "سري للغاية" ? "bg-red-500/10" : 
                selectedReport.status === "سري" ? "bg-amber-500/10" : "bg-slate-800/50"
              } border-b border-slate-800`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                      selectedReport.type === 'مداهمة' ? 'bg-red-500/20 text-red-500' :
                      selectedReport.type === 'استخباراتي' ? 'bg-purple-500/20 text-purple-500' :
                      'bg-blue-500/20 text-blue-500'
                    }`}>
                      {selectedReport.type === 'مداهمة' ? <ShieldAlert className="w-8 h-8" /> : <FileText className="w-8 h-8" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="text-2xl font-black text-white">{selectedReport.title}</h3>
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-widest ${
                          selectedReport.status === "سري للغاية" ? "bg-red-600 text-white" : 
                          selectedReport.status === "سري" ? "bg-amber-500/20 text-amber-500" :
                          "bg-slate-800 text-slate-400"
                        }`}>
                          {selectedReport.status}
                        </span>
                      </div>
                      <p className="text-slate-400 text-sm mt-1">الرقم المرجعي: #{selectedReport.id} • بتاريخ {selectedReport.date}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedReport(null)}
                    className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all shadow-lg"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-10 space-y-8 bg-slate-900/50" dir="rtl">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pb-8 border-b border-slate-800/50">
                  <div className="space-y-1">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">نوع التقرير</p>
                    <p className="text-sm text-white font-bold">{selectedReport.type}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">المصدر</p>
                    <p className="text-sm text-blue-400 font-bold flex items-center gap-2">
                       <User className="w-4 h-4" />
                       {selectedReport.author}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">مستوى الأولوية</p>
                    <p className={`text-sm font-bold flex items-center gap-2 ${
                      selectedReport.priority === "قصوى" ? "text-red-500" : 
                      selectedReport.priority === "عالية" ? "text-amber-500" : "text-emerald-500"
                    }`}>
                       <ArrowUpRight className="w-4 h-4" />
                       {selectedReport.priority}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">تاريخ الأرشفة</p>
                    <p className="text-sm text-slate-300 font-mono">{selectedReport.date}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    المحتوى العملياتي
                  </h4>
                  <div className="bg-slate-950/50 p-8 rounded-[2rem] border border-slate-800/50 relative">
                     <Quote className="absolute top-4 left-4 w-12 h-12 text-slate-800 opacity-20" />
                     <p className="text-slate-300 leading-[2] text-lg font-medium whitespace-pre-wrap relative z-10">
                        {selectedReport.content || "لا توجد تفاصيل إضافية مسجلة لهذا التقرير."}
                     </p>
                  </div>
                </div>
                
                <div className="space-y-4 pt-4">
                   <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4" />
                    ملاحظات القائد
                  </h4>
                  <div className="p-6 rounded-2xl bg-blue-500/5 border border-blue-500/10 text-blue-400/80 text-sm italic leading-relaxed">
                     "يجب التعامل مع المعلومات الواردة في هذا التقرير بحذر شديد وفقاً لبروتوكول السرية المعتمد. أي تسريب قد يعرض العمليات القائمة للخطر."
                  </div>
                </div>
              </div>

              <div className="p-8 bg-slate-950/80 border-t border-slate-800 flex justify-between items-center">
                <div className="flex gap-4">
                   <button className="h-12 px-8 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-2xl transition-all border border-slate-700 flex items-center gap-2">
                      <Printer className="w-5 h-5" />
                      طباعة النسخة الورقية
                   </button>
                   <button className="h-12 px-8 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-2xl transition-all border border-slate-700 flex items-center gap-2">
                      <Download className="w-5 h-5" />
                      تصدير PDF
                   </button>
                </div>
                <button 
                  onClick={() => setSelectedReport(null)}
                  className="h-12 px-10 bg-red-600 hover:bg-red-500 text-white font-bold rounded-2xl shadow-xl shadow-red-500/20 transition-all active:scale-95"
                >
                  إغلاق السجل
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* TARGET DETAIL MODAL */}
      <AnimatePresence>
        {selectedTarget && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedTarget(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-[2.5rem] p-0 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="p-8 bg-gradient-to-br from-slate-800/50 to-transparent border-b border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-6">
                  <div className="flex items-center gap-6">
                    <div className="w-24 h-24 rounded-3xl bg-slate-800 flex items-center justify-center text-4xl font-black text-slate-500 border-4 border-slate-700">
                      {selectedTarget.name?.charAt(0) || "?"}
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-3xl font-black text-white">{selectedTarget.name}</h3>
                        {selectedTarget.nickname && <span className="text-xl text-slate-500 font-bold">({selectedTarget.nickname})</span>}
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          selectedTarget.danger === "مرتفع" ? "bg-red-500/20 text-red-400 border border-red-500/20" : 
                          "bg-amber-500/20 text-amber-400 border border-amber-500/20"
                        }`}>
                          خطورة {selectedTarget.danger}
                        </span>
                      </div>
                      <p className="text-slate-400 font-medium flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        {selectedTarget.role} • {selectedTarget.status}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedTarget(null)}
                    className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all shadow-lg"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-10" dir="rtl">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                      <User className="w-4 h-4 text-red-500" />
                      البيانات الشخصية
                    </h4>
                    <div className="space-y-3 bg-slate-950/50 p-5 rounded-3xl border border-slate-800/50">
                      <div>
                        <p className="text-[10px] text-slate-500 mb-1">اسم الأب واللقب</p>
                        <p className="text-sm text-white font-bold">{selectedTarget.fatherName || "---"}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 mb-1">اسم الأم ولقبها</p>
                        <p className="text-sm text-white font-bold">{selectedTarget.motherName || "---"}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 mb-1">تاريخ الولادة</p>
                        <p className="text-sm text-white font-bold">{selectedTarget.dob || "---"}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 mb-1">رقم الهوية</p>
                        <p className="text-sm text-white font-bold font-mono tracking-wider">{selectedTarget.idNumber || "---"}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-blue-500" />
                      الإقامة والعمل
                    </h4>
                    <div className="space-y-3 bg-slate-950/50 p-5 rounded-3xl border border-slate-800/50">
                      <div>
                        <p className="text-[10px] text-slate-500 mb-1">العنوان الفعلي</p>
                        <p className="text-sm text-white font-medium italic">{selectedTarget.address || selectedTarget.location}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 mb-1">المهنة الحالية</p>
                        <p className="text-sm text-white font-medium">{selectedTarget.job || "---"}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 mb-1">أماكن التردد</p>
                        <p className="text-xs text-slate-400 leading-relaxed">{selectedTarget.usualPlaces || "لا توجد بيانات مسجلة عن تنقلاته المعتادة"}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                       <ShieldAlert className="w-4 h-4 text-amber-500" />
                       الوضعية الأمنية
                    </h4>
                    <div className="space-y-3 bg-slate-950/50 p-5 rounded-3xl border border-slate-800/50">
                       <div>
                        <p className="text-[10px] text-slate-500 mb-1">روابط الشبكة النشطة</p>
                        <div className="flex flex-wrap gap-1">
                          {selectedTarget.relationships && selectedTarget.relationships.length > 0 ? (
                            selectedTarget.relationships.map((rel: any, i: number) => {
                              const related = targets.find(t => t.id === rel.targetId);
                              return (
                                <span key={i} className="px-2 py-0.5 rounded-md bg-red-500/10 text-red-500 text-[9px] font-black border border-red-500/20">
                                  {related?.name} ({rel.type})
                                </span>
                              );
                            })
                          ) : (
                            <span className="text-[10px] text-slate-500 italic">لا توجد روابط موثقة</span>
                          )}
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 mb-1">السوابق العدلية</p>
                        <p className="text-xs text-slate-400 italic leading-relaxed line-clamp-3">
                          {selectedTarget.priorConvictions || "لا توجد سوابق مسجلة في المنظومة حالياً"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-500 uppercase flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-emerald-500" />
                      المحاضر الأمنية المرتبطة
                    </span>
                    <span className="bg-slate-800 px-2 py-0.5 rounded text-[10px] text-slate-400">
                      {selectedTarget.legalCases?.length || 0} محاضر
                    </span>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedTarget.legalCases && selectedTarget.legalCases.length > 0 ? (
                      selectedTarget.legalCases.map((c: any, idx: number) => (
                        <div key={idx} className="bg-slate-800/30 border border-slate-800 p-4 rounded-3xl flex items-start gap-4 text-right">
                          <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-400">
                            <Database className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-white mb-1">رقم المحضر: {c.caseNumber}</p>
                            <p className="text-[10px] text-slate-400 mb-0.5">{c.unit}</p>
                            <p className="text-[10px] text-emerald-500 font-medium">الموضوع: {c.subject}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="md:col-span-2 text-center py-6 bg-slate-800/10 rounded-3xl border border-dashed border-slate-800">
                        <p className="text-xs text-slate-600">لا توجد محاضر إلكترونية مؤرشفة لهذا الملف بعد</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                   <h4 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                      <Share2 className="w-4 h-4 text-blue-500" />
                      خريطة العلاقات المباشرة
                    </h4>
                    <div className="flex flex-wrap gap-3">
                      {selectedTarget.relationships && selectedTarget.relationships.length > 0 ? (
                        selectedTarget.relationships.map((rel: any, idx: number) => (
                          <div key={idx} className="flex items-center gap-3 bg-slate-900 border border-slate-800 px-4 py-2 rounded-2xl hover:border-blue-500/30 transition-all cursor-default text-right">
                             <div className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-500">
                                {targets.find(t => t.id === rel.targetId)?.name?.charAt(0) || "?"}
                             </div>
                             <div>
                                <p className="text-xs text-white font-bold">{targets.find(t => t.id === rel.targetId)?.name}</p>
                                <p className="text-[10px] text-blue-400 font-black uppercase tracking-tighter">{rel.type}</p>
                             </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-[10px] text-slate-600 italic">لا توجد روابط تم توثيقها حالياً</p>
                      )}
                    </div>
                </div>
              </div>

              <div className="p-6 bg-slate-950/50 border-t border-slate-800 flex justify-between items-center gap-4">
                <div className="text-[10px] text-slate-500 flex items-center gap-4">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> آخر تحديث: {selectedTarget.addedDate}</span>
                  <span className="flex items-center gap-1"><Globe className="w-3 h-3" /> معرف الملف: #{selectedTarget.id}</span>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={() => {
                      startEditTarget(selectedTarget);
                      setSelectedTarget(null);
                    }}
                    className="h-10 px-6 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-all border border-slate-700 shadow-xl"
                  >
                    تعديل الملف
                  </button>
                  <button className="h-10 px-6 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-all shadow-xl shadow-red-500/20">
                    طباعة بطاقة أمنية
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MOBILE NAV */}
      <div className="fixed bottom-0 left-0 right-0 h-20 bg-slate-950/95 backdrop-blur-xl border-t border-slate-800 flex justify-around items-center z-50 md:hidden">
        {menuItems.slice(0, 4).map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
              activeTab === item.id ? "text-red-500" : "text-slate-500"
            }`}
          >
            <item.icon className="w-5 h-5" />
            {item.name}
          </button>
        ))}
      </div>
    </div>
  );
}
