let requestsArray = []
let ordersArray = []
let onduty = []
let offduty = []
let selectedItem;
let logged = 0;
let selectedAVLAreas = []

class order {
    constructor(Amount, ConfirmOrder, DeliveryArea, Delivery_Point, Delivery_Time, Discount, Order_Number, Other_Parcel, Parcel_Category, PickupArea, Pickup_Point, Pickup_Time, Recipient_Mob, Recipient_Name, RejectReason, Sender_Mob, Sender_Name, Status, date, key, time, trackStatus, paymentMode) {
        this.Amount = Amount;
        this.ConfirmOrder = ConfirmOrder;
        this.DeliveryArea = DeliveryArea;
        this.Delivery_Point = Delivery_Point;
        this.Delivery_Time = Delivery_Time;
        this.Discount = Discount;
        this.Order_Number = Order_Number;
        this.Other_Parcel = Other_Parcel;
        this.Parcel_Category = Parcel_Category;
        this.PickupArea = PickupArea;
        this.Pickup_Point = Pickup_Point;
        this.Pickup_Time = Pickup_Time;
        this.Recipient_Mob = Recipient_Mob;
        this.Recipient_Name = Recipient_Name;
        this.RejectReason = RejectReason;
        this.Sender_Mob = Sender_Mob;
        this.Sender_Name = Sender_Name;
        this.Status = Status;
        this.date = date;
        this.key = key;
        this.time = time;
        this.trackStatus = trackStatus;
        this.paymentMode = paymentMode;
    }
}

requestsArray = [
    { "PickupArea": "Lalapet", "DeliveryArea": "Mehdipatnam", "Status": "Accepted", "date": "01/07/2025", "time": "2:45 PM", "key": "1" },

    { "PickupArea": "Medchal", "DeliveryArea": "Lalapet", "Status": "Rejected", "date": "02/07/2025", "time": "5:00 PM", "key": "2" },

    { "PickupArea": "Mehdipatnam", "DeliveryArea": "Patancheruvu", "Status": "Accepted", "date": "02/07/2025", "time": "12:45 PM", "key": "3" },

    { "PickupArea": "Secunderabad", "DeliveryArea": "Medchal", "Status": "Accepted", "date": "02/07/2025", "time": "4:15 PM", "key": "4" },

    { "PickupArea": "Lalapet", "DeliveryArea": "Secunderabad", "Status": "Timeout", "date": "11/07/2025", "time": "11:45 AM", "key": "5" },

    { "PickupArea": "Nagaram", "DeliveryArea": "Mehdipatnam", "Status": "Accepted", "date": "07/07/2025", "time": "5:30 PM", "key": "6" },
]

ordersArray = [
    new order(80, "Confirmed", "Lalapet", "Ram Theater", "12:35 PM", 0, "8367629464", "", "Books/Records", "Nagaram", "Nagaram Bus Stop", "11:30 AM", "9908791864", "Ram Teja", "", "8367629464", "Ramudu", "Accepted", "24/07/2025", "8367629464", "11:00 AM", "Delivered", "Cash"),

    new order(65, "Confirmed", "Ashok Nagar (NFC)", "Bus Stop", "12:35 PM", 0, "8367629464", "", "Books/Records", "Secunderabad", "Rethifile Bus Station", "11:30 AM", "9908791864", "Ram Teja", "", "8525365214", "Nani", "Accepted", "24/07/2025", "9636565625", "11:00 AM", "Delivered", "Online"),


    new order(75, "Confirmed", "Ameerpet", "Metro Station", "12:35 PM", 0, "8367629464", "", "Books/Records", "Malkajgiri", "Sai Ram Bus Stop", "11:30 AM", "9908791864", "Pravalika", "", "8367629464", "Ganesh", "Accepted", "24/07/2025", "8367629464", "11:00 AM", "Delivered", "Online"),


    new order(150, "Confirmed", "RG Colony", "2BHK Bus Stop", "2:34 PM", 0, "8367629464", "", "Books/Records", "Lalapet", "Majid Bus Stop", "11:30 AM", "9908791864", "Ram Teja", "", "8367629464", "Ramudu", "Accepted", "23/07/2025", "8367629464", "1:00 PM", "Picked", "Cash"),
]


let initialLoadCompleteREQ = false;
let initialLoadCompleteORD = false;

getId('time_date_Home').innerHTML = getHomeDateTime();

firebase.database().ref("onDuty").on("child_added", function (snapshot) {
    if (!initialLoadCompleteREQ) return;

    const newOrder = snapshot.val();
    newOrder.key = snapshot.key;
    requestsArray.push(newOrder);
    fillDashboard();
});

firebase.database().ref("offDuty").on("child_added", function (snapshot) {
    if (!initialLoadCompleteREQ) return;

    const newOrder = snapshot.val();
    newOrder.key = snapshot.key;
    requestsArray.push(newOrder);
    fillDashboard();
});

firebase.database().ref("confirmedOrders").on("child_added", function (snapshot) {
    if (!initialLoadCompleteORD) return;
    console.log("child Added ORD");
    const newOrder = snapshot.val();
    newOrder.key = snapshot.key;
    ordersArray.push(newOrder);

    fillDashboard();
});


function InitialLoadDatabase() {
    onduty = []
    offduty = []
    ordersArray = []

    firebase.database().ref("ondutyStatus").once("value", function (snapshot) {
        const data = snapshot.val();
        if (data == 0) {
            getId('duty_Toggle').checked = false;
        } else if (data == 1) {
            getId('duty_Toggle').checked = true;
        }
    });

    firebase.database().ref("onDuty").once("value", function (snapshot) {
        const data = snapshot.val();
        if (data) {
            Object.keys(data).forEach((key) => {
                const item = data[key];
                onduty.push(item);
            });
        }
    });

    firebase.database().ref("offDuty").once("value", function (snapshot) {
        const data = snapshot.val();
        if (data) {
            Object.keys(data).forEach((key) => {
                const item = data[key];
                offduty.push(item);
            });
        }
        initialLoadCompleteREQ = true;
    });

    firebase.database().ref("confirmedOrders").once("value", function (snapshot) {
        const data = snapshot.val();
        if (data) {
            Object.keys(data).forEach((key) => {
                const item = data[key];
                ordersArray.push(item);
            });
        }

        initialLoadCompleteORD = true;
        requestsArray = offduty.concat(onduty);
        fillDashboard();
    });
}

function fillDashboard(filter = "T") {
    let total = 0, accepted = 0, reject = 0;
    let filterValue;
    function formatDate(dateObj) {
        const day = String(dateObj.getDate()).padStart(2, '0');
        const month = String(dateObj.getMonth() + 1).padStart(2, '0'); // months are 0-indexed
        const year = dateObj.getFullYear();
        return `${day}/${month}/${year}`;
    }

    if (filter === "T") {
        // Today
        filterValue = formatDate(new Date()); // e.g., '11/07/2025'
    } else if (filter === "W") {
        // This Week (Monday to Sunday)
        const today = new Date();
        const day = today.getDay(); // 0 (Sun) to 6 (Sat)
        const monday = new Date(today);
        monday.setDate(today.getDate() - ((day + 6) % 7)); // go back to Monday
        const weekDates = [];

        for (let i = 0; i < 7; i++) {
            const d = new Date(monday);
            d.setDate(monday.getDate() + i);
            weekDates.push(formatDate(d)); // 'DD/MM/YYYY'
        }

        filterValue = weekDates;
    } else if (filter === "M") {
        // This Month
        const today = new Date();
        filterValue = {
            month: today.getMonth() + 1, // 1-indexed for DD/MM/YYYY
            year: today.getFullYear()
        };
    } else if (filter === "TO") {
        // Total (no filtering)
        filterValue = null;
    }

    // Filter requests
    const filteredRequests = requestsArray.filter(item => {
        if (filter === "TO") return true;
        if (filter === "T") return item.date === filterValue;
        if (filter === "W") return filterValue.includes(item.date);
        if (filter === "M") {
            const [day, month, year] = item.date.split('/').map(Number);
            return month === filterValue.month && year === filterValue.year;
        }
    });

    // Process requests
    // Accepted = On Duty
    // Rejected = Off Duty
    filteredRequests.forEach(request => {
        getId('liveREQcontainer').innerHTML = "";
        total++;
        if (offduty.some(item => item.KEY === request.KEY)) {
            reject++;
        } else if (onduty.some(item => item.KEY === request.KEY)) {
            accepted++;
            if (request.Status == "Pending") {
                let RequestItem = createRitem(request);
                getId('liveREQcontainer').appendChild(RequestItem);
            }
        }
    });

    setText("totalREQcount", total === 0 ? "0" : total < 10 ? "0" + total : total);
    setText("acceptedREQcount", accepted === 0 ? "0" : accepted < 10 ? "0" + accepted : accepted);
    setText("rejectedREQcount", reject === 0 ? "0" : reject < 10 ? "0" + reject : reject);


    // Reset counters for orders
    total = 0;
    accepted = 0;
    reject = 0;

    // Filter orders
    const filteredOrders = ordersArray.filter(item => {
        if (filter === "TO") return true;
        if (filter === "T") return item.date === filterValue;
        if (filter === "W") return filterValue.includes(item.date);
        if (filter === "M") {
            const [day, month, year] = item.date.split('/').map(Number);
            return month === filterValue.month && year === filterValue.year;
        }
    });

    // Process orders
    filteredOrders.forEach(orderItem => {
        getId('liveORDcontainer').innerHTML = "";
        total++;
        if (!(orderItem.TrackStatus.includes("Delivered"))) {
            accepted++;
        } else {
            reject++;
        }
    });

    setText("totalORDcount", total === 0 ? "0" : total < 10 ? "0" + total : total);
    setText("acceptedORDcount", accepted === 0 ? "0" : accepted < 10 ? "0" + accepted : accepted);
    setText("rejectedORDcount", reject === 0 ? "0" : reject < 10 ? "0" + reject : reject);
}

function navigation(ref) {
    removeActive();
    ref.classList.add("active");
    hide('homeScreenContent');
    hide('requestScreenContent');
    hide('ordersScreenContent');

    if (ref.id == "REQ") {
        getId('mainTitle').innerHTML = "Requests";
        getId("requestTabs").children[0].click();
        show('requestScreenContent');
    } else if (ref.id == "HOME") {
        getId('mainTitle').innerHTML = "Dashboard";
        show('homeScreenContent');
    } else if (ref.id == "ORD") {
        getId('mainTitle').innerHTML = "Orders";
        getId("orderTabs").children[0].click();
        show('ordersScreenContent');
    }
} // SOLVED

function changeRequestTabs(ref) {
    getId("requestTabs").children[0].classList.remove('active');
    getId("requestTabs").children[1].classList.remove('active');
    getId("requestTabs").children[2].classList.remove('active');

    ref.classList.add('active');

    loadREQtabData(ref.innerHTML);
} // SOLVED

function loadREQtabData(tab) {
    hide('allREQcontent');
    hide('acceptedREQcontent');
    hide('rejectedREQcontent');

    let contentId = "";
    let dataArray = [];

    if (tab === "All") {
        contentId = "allREQcontent";
        dataArray = requestsArray;
    } else if (tab === "On Duty") {
        contentId = "acceptedREQcontent";
        dataArray = onduty;
    } else if (tab === "Off Duty") {
        contentId = "rejectedREQcontent";
        dataArray = offduty;
    }

    const contentEl = getId(contentId);
    contentEl.innerHTML = "";

    const grouped = groupByDate(dataArray);
    const sortedDates = Object.keys(grouped).sort((a, b) => {
        // convert to date object for proper sort
        const [da, ma, ya] = a.split('/');
        const [db, mb, yb] = b.split('/');
        return new Date(`${ya}-${ma}-${da}`) - new Date(`${yb}-${mb}-${db}`);
    }).reverse(); // Latest date on top

    sortedDates.forEach((date) => {
        // Header
        const header = document.createElement("p");
        header.textContent = formatDateTitle(date);
        header.classList.add("tabGroupDate");

        contentEl.appendChild(header);

        // Requests of that date
        grouped[date].forEach((element) => {
            const item = createRitem(element);
            contentEl.appendChild(item);
        });
    });

    show(contentId);
} // SOLVED

function changeOrderTabs(ref) {
    getId("orderTabs").children[0].classList.remove('active');
    getId("orderTabs").children[1].classList.remove('active');
    getId("orderTabs").children[2].classList.remove('active');

    ref.classList.add('active');

    loadORDtabData(ref.innerHTML);
}

function loadORDtabData(tab) {
    hide('allORDcontent');
    hide('liveORDcontent');
    hide('processedORDcontent');

    let contentId = "";
    let dataArray = [];

    if (tab === "All") {
        contentId = "allORDcontent";
        dataArray = ordersArray;
    } else if (tab === "Live") {
        contentId = "liveORDcontent";
        dataArray = ordersArray.filter(order =>
            (!(order.TrackStatus.includes("Delivered")))
        );
    } else if (tab === "Processed") {
        contentId = "processedORDcontent";
        dataArray = ordersArray.filter(order =>
            (order.TrackStatus.includes("Delivered")) || (order.TrackStatus == 'Rejected')
        );
    }

    const contentEl = getId(contentId);
    contentEl.innerHTML = "";

    const grouped = groupByDate(dataArray);
    const sortedDates = Object.keys(grouped).sort((a, b) => {
        // convert to date object for proper sort
        const [da, ma, ya] = a.split('/');
        const [db, mb, yb] = b.split('/');
        return new Date(`${ya}-${ma}-${da}`) - new Date(`${yb}-${mb}-${db}`);
    }).reverse(); // Latest date on top

    sortedDates.forEach((date) => {
        // Header
        const header = document.createElement("p");
        header.textContent = formatDateTitle(date);
        header.classList.add("tabGroupDate");

        contentEl.appendChild(header);

        // Requests of that date
        grouped[date].forEach((element) => {
            const item = createOrderItem(element);
            contentEl.appendChild(item);
        });
    });

    show(contentId);
}

function createRitem(Item) {
    let RequestItem = document.createElement("div");
    let top = document.createElement("p");
    let mid = document.createElement("p");
    let bottom = document.createElement("p");

    let status = document.createElement("span");
    let time = document.createElement("time");

    RequestItem.classList.add("RequestItem");

    top.classList.add("top");
    mid.classList.add("mid");
    bottom.classList.add("bottom");

    status.textContent = Item.Status;
    time.textContent = Item.time;
    mid.textContent = Item.P_Area + " - " + Item.D_Area;
    // bottom.textContent = Item.P_Point + " - " + Item.D_Point;
    bottom.textContent = Item.P_Category;

    if (Item.Status == "Pending") {
        RequestItem.addEventListener("click", () => acceptOrder(Item));
    }

    top.appendChild(status);
    top.appendChild(time);

    RequestItem.appendChild(top);
    RequestItem.appendChild(mid);
    RequestItem.appendChild(bottom);

    return RequestItem;
}

function acceptOrder(Item) {
    closeREQpopup();
    selectedItem = { ...Item };
    getId('locationsCNF_REQ').innerHTML = selectedItem.P_Area + " - " + selectedItem.D_Area;
    show('popupContainer');
    show('AVL_confirmPopUp');
}

function rejectOrder() {
    closeREQpopup();
    getId('locationsCNF_REJ').innerHTML = selectedItem.P_Area + " - " + selectedItem.D_Area;
    show('popupContainer');
    show('ORD_RJC_confirmPopUp');
}

function confirmOrder() {
    closeREQpopup();

    setText('PD_Areas_Popup', selectedItem.P_Area + " - " + selectedItem.D_Area);
    setText('PD_Points_Popup', selectedItem.P_Point + " - " + selectedItem.D_Point);
    setText('item_Details_Popup', selectedItem.P_Category);

    show('popupContainer');
    show('ORD_confirmPopUp');
}

function confirmOrderAction() {
    let P_Time = formatTo12Hour(getId("pickupTimeInput").value);
    let D_Time = formatTo12Hour(getId("deliveryTimeInput").value);
    let O_Number = getValue('orderNumberInput');
    let S_Name = getValue('senderNameInput');
    let S_Mobile = getValue('senderMobileInput');
    let R_Name = getValue('recipientNameInput');
    let R_Mobile = getValue('recipientMobileInput');

    let PD_Areas = getId('PD_Areas_Popup').innerHTML;
    let PD_Points = getId('PD_Points_Popup').innerHTML;
    let P_Category = getId('item_Details_Popup').innerHTML;
    let O_Parcel = selectedItem.O_Parcel;
    let Amount = selectedItem.Amount;
    let Duration = selectedItem.Duration;
    let DeliveryMode = selectedItem.deliveryMode;

    if (DeliveryMode == "Express") {
        if (Amount.includes("-")) {
            Amount = Amount.split("-")[1];
            Duration = Duration.split("-")[1];
        } else {
            Amount = Amount;
        }
    } else if (DeliveryMode == "Normal") {
        if (Amount.includes("-")) {
            Amount = Amount.split("-")[0];
            Duration = Duration.split("-")[0];
        } else {
            Amount = Amount;
        }
    }

    if (P_Time != "Invalid time" && D_Time != "Invalid time" && O_Number != "" && S_Name != "" && S_Mobile != "" && R_Name != "" && R_Mobile != "") {
        firebase.database().ref("onDuty/" + selectedItem.KEY).update({
            Status: "Accepted",
            O_Number: O_Number
        }).then(() => {
            firebase.database().ref("confirmedOrders/" + O_Number).set({
                P_Time: P_Time,
                D_Time: D_Time,
                O_Number: O_Number,
                S_Name: S_Name,
                S_Mobile: S_Mobile,
                R_Name: R_Name,
                R_Mobile: R_Mobile,

                PD_Areas: PD_Areas,
                PD_Points: PD_Points,
                P_Category: P_Category,
                O_Parcel: O_Parcel,

                Amount: Amount,
                Duration: Duration,

                time: formatTime12Hour(),
                date: getFormattedDate(),

                TrackStatus: "Order Accepted",
                DeliveryMode: DeliveryMode
            }).then(() => {
                window.location.reload();
            })
        }).catch((error) => {
            alert("Error while processing the request:" + error);
        })
    } else {

    }
}

function rejectOrderAction() {
    let rejectReason = getValue('rejectReasonInput');
    if (checkInput('rejectReasonInput')) {
        firebase.database().ref("onDuty/" + selectedItem.KEY).update({
            Status: "Rejected",
            RejectReason: rejectReason
        }).then(() => {
            getId('rejectReasonInput').value = "";
            closeREQpopup();
            window.location.reload();
        }).catch((error) => {
            alert("Error while processing the request:" + error);
        })
    }
}

function createOrderItem(Item) {
    let RequestItem = document.createElement("div");
    let top = document.createElement("p");
    let mid = document.createElement("p");
    let bottom = document.createElement("p");

    let status = document.createElement("span");
    let time = document.createElement("time");

    RequestItem.classList.add("RequestItem");

    if (!(Item.TrackStatus.includes("Delivered"))) {
        RequestItem.addEventListener("click", () => viewLiveORDitem(Item));
    } else {
        RequestItem.addEventListener("click", () => viewORDitem(Item));
    }

    top.classList.add("top");
    mid.classList.add("mid");
    bottom.classList.add("bottom");

    status.textContent = Item.Status;
    time.textContent = Item.time;
    mid.textContent = Item.PD_Areas;
    bottom.textContent = Item.P_Category;

    top.appendChild(status);
    top.appendChild(time);

    RequestItem.appendChild(top);
    RequestItem.appendChild(mid);
    RequestItem.appendChild(bottom);

    return RequestItem;
}

function dutyStatus() {
    let duty_Toggle = getId('duty_Toggle');
    if (duty_Toggle.checked) {
        firebase.database().ref("ondutyStatus").set(1);
    } else {
        firebase.database().ref("ondutyStatus").set(0);
    }
}

function viewORDitem(Item) {
    closeREQpopup();
    setText('PD_Areas_VD_Popup', Item.PD_Areas);
    setText('PD_Points_VD_Popup', Item.PD_Points);
    setText('SR_Details_VD_Popup', Item.R_Name + " - " + Item.S_Name);
    setText('MOB_Details_VD_Popup', Item.R_Mobile + " - " + Item.S_Mobile);
    setText('item_Details_VD_Popup', Item.P_Category);
    setText('orderNo_VD_Popup', Item.O_Number);
    setText('date_VD_Popup', Item.date);
    setText('time_VD_Popup', Item.P_Time + " - " + Item.D_Time);
    setText('paymentMode_VD_Popup', "Payment Mode: " + Item.Payment_Mode);
    setText('amount_VD_Popup', "Amount: " + Item.Amount + "/-");
    setText('status_VD_popup', Item.TrackStatus);

    setText('duration_VD_Popup', "Duration: " + Item.Duration);
    setText('verdict_VD_Popup', "Verdict: " + Item.Verdict);

    show('popupContainer');
    show('viewOrder_PopUp');
}

function viewLiveORDitem(Item) {
    selectedItem = { ...Item };

    closeREQpopup();
    setText('PD_Areas_VLD_Popup', Item.PD_Areas);
    setText('PD_Points_VLD_Popup', Item.PD_Points);
    setText('SR_Details_VLD_Popup', Item.S_Name + " - " + Item.R_Name);
    setText('MOB_Details_VLD_Popup', Item.S_Mobile + " - " + Item.R_Mobile);
    setText('item_Details_VLD_Popup', Item.P_Category);
    setText('orderNo_VLD_Popup', Item.O_Number);
    setText('date_VLD_Popup', Item.date);
    setText('time_VLD_Popup', Item.P_Time + " - " + Item.D_Time);
    setText('amount_VLD_Popup', "Amount: " + Item.Amount + "/-");
    setText('status_VLD_popup', "Status: " + Item.TrackStatus);
    timer(Item.D_Time);

    show('popupContainer');
    show('viewLiveOrder_PopUp');
}

function updateTrackInfo() {
    let trackInfo = getValue('trackStatus_Input_VLD');

    firebase.database().ref("confirmedOrders/" + selectedItem.O_Number).update({
        TrackStatus: trackInfo
    }).then(() => {
        selectedItem.TrackStatus = trackInfo;
        setText('status_VLD_popup', "Status: " + selectedItem.TrackStatus);
        getId('trackStatus_Input_VLD').value = "";

    }).catch((error) => {
        alert("Error while processing the request:" + error);
    });
}

function openDEL_CNF_Popup() {
    closeREQpopup();
    setText('locationsCNF_DEL', selectedItem.PD_Areas);
    show('popupContainer');
    show('ORD_Delivered_CNF_PopUp');
}

function deliveriedAction() {
    let paymentMode = getValue('PaymentMode_Input_VLD');
    let duration = getText("T_hrs") + " : " + getText("T_min") + " : " + getText("T_sec");
    let verdict = "On time";

    if (duration.includes("-")) {
        verdict = "Late";
    } else {
        verdict = "On time";
    }

    let DelTime = formatTime12Hour();

    firebase.database().ref("confirmedOrders/" + selectedItem.O_Number).update({
        TrackStatus: "Delivered @ " + DelTime,
        Payment_Mode: paymentMode,
        Duration: duration,
        Verdict: verdict
    }).then(() => {
        selectedItem.TrackStatus = "Delivered";
        setText('status_VLD_popup', "Status: " + selectedItem.TrackStatus);
        getId('PaymentMode_Input_VLD').value = "";
        window.location.reload();
    }).catch((error) => {
        alert("Error while processing the request:" + error);
    });
}

function timer(deadline) {
    const D_Time24 = convertTo24Hour(deadline);
    const D_hrs = D_Time24.hours;
    const D_min = D_Time24.minutes;
    const D_sec = 0;

    const interval = setInterval(() => {
        const now = new Date();
        const hrs = now.getHours();
        const min = now.getMinutes();
        const sec = now.getSeconds();

        const remaining = subtractHMS(hrs, min, sec, D_hrs, D_min, D_sec);
        const F_hrs = remaining.hours.toString().padStart(2, '0');
        const F_mins = remaining.minutes.toString().padStart(2, '0');
        const F_sec = remaining.seconds.toString().padStart(2, '0');

        setText('T_hrs', F_hrs);
        setText('T_min', F_mins);
        setText('T_sec', F_sec);

        // Check for timeout
        if (remaining.hours === 0 && remaining.minutes === 0 && remaining.seconds === 0) {
            clearInterval(interval); // stop the timer
            onTimeOut(); // call your timeout function
        }
    }, 1000);
}

function onTimeOut() {
    getId('timeLeft_VLD').classList.add('timeUp');

    setText('T_hrs', '00');
    setText('T_min', '00');
    setText('T_sec', '00');
    let hrs = 0;
    let mins = 0;
    let sec = 0;

    setInterval(() => {
        sec++;
        if (sec > 59) {
            sec = 0;
            mins++;
        }

        if (mins > 59) {
            mins = 0
            hrs++;
        }

        if (hrs > 23) {
            hrs = 0;
        }

        let S_hrs = " - " + hrs.toString().padStart(2, '0');
        let S_min = mins.toString().padStart(2, '0');
        let S_sec = sec.toString().padStart(2, '0');

        setText('T_hrs', S_hrs);
        setText('T_min', S_min);
        setText('T_sec', S_sec);

    }, 1000);
}

function subtractHMS(startH, startM, startS, endH, endM, endS) {
    // Convert both times to total seconds
    const startTotal = startH * 3600 + startM * 60 + startS;
    const endTotal = endH * 3600 + endM * 60 + endS;

    let diff = endTotal - startTotal;

    // If end is before start, assume it's on the next day
    if (diff < 0) {
        diff += 24 * 3600;
    }

    const hours = Math.floor(diff / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    const seconds = diff % 60;

    return { hours, minutes, seconds };
}

function removeActive() {
    getId("NavBar").children[0].classList.remove('active');
    getId("NavBar").children[1].classList.remove('active');
    getId("NavBar").children[2].classList.remove('active');
}

function closeREQpopup() {
    hide('popupContainer');
    hide('AVL_confirmPopUp');
    hide('ORD_confirmPopUp');
    hide('ORD_RJC_confirmPopUp');
    hide('viewOrder_PopUp');
    hide('viewLiveOrder_PopUp');
    hide('ORD_Delivered_CNF_PopUp');
}

function convertTo24Hour(time12h) {
    const [time, modifier] = time12h.trim().toUpperCase().split(" ");
    let [hours, minutes] = time.split(":").map(Number);
    let sec = 0;
    if (modifier === "PM" && hours !== 12) {
        hours += 12;
    } else if (modifier === "AM" && hours === 12) {
        hours = 0;
    }

    return { hours, minutes, sec };
}

function formatTo12Hour(time24 = "00:00") {
    if (!time24.includes(":")) return "Invalid time";

    const [hourStr, minute] = time24.split(":");
    let hour = parseInt(hourStr, 10);

    if (isNaN(hour) || isNaN(parseInt(minute))) return "Invalid time";

    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12;
    hour = hour === 0 ? 12 : hour;

    return `${hour}:${minute} ${ampm}`;
}

function getHomeDateTime() {
    const date = new Date();

    const options = {
        weekday: 'short',   // "Tue"
        month: 'long',      // "July"
        day: '2-digit',     // "01"
        year: 'numeric'     // "2025"
    };

    return date.toLocaleDateString('en-US', options);
}

function formatDateTitle(dateStr) {
    const [dd, mm, yyyy] = dateStr.split('/');
    const dateObj = new Date(`${yyyy}-${mm}-${dd}`);

    const options = { month: "long", day: "2-digit", year: "numeric" };
    return dateObj.toLocaleDateString("en-US", options); // e.g., July 01, 2025
}

function groupByDate(array) {
    const grouped = {};
    array.forEach((req) => {
        const date = req.date || getFormattedDate(); // fallback if missing
        if (!grouped[date]) grouped[date] = [];
        grouped[date].push(req);
    });
    return grouped;
}

function isNotOlderThan10Minutes(dateStr, timeStr) {
    // Parse the date string: "dd/mm/yyyy"
    const [day, month, year] = dateStr.split('/');

    // Parse time string: "hh:mm AM/PM"
    const [timePart, ampm] = timeStr.split(' ');
    let [hours, minutes] = timePart.split(':').map(Number);

    // Convert 12hr to 24hr format
    if (ampm === 'PM' && hours < 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;

    // Create a Date object from combined date and time
    const fullDate = new Date(year, month - 1, day, hours, minutes);

    const now = new Date();
    const diffInMinutes = (now - fullDate) / (1000 * 60);

    return diffInMinutes <= 10 && diffInMinutes >= 0;
}

const getObjectByKey = (key) => {
    return requestsArray.find(request => request.key === key);
};

const getOrdByKey = (key) => {
    return ordersArray.find(request => request.key === key);
};



// FINALIZED

function login() {
    let userName = getValue('UserName');
    let password = getValue('Password');
    hide('errorMsg');

    if (userName == "" || password == "") {
        setText('errorMsg', "Username/Password cannot be empty");
        show('errorMsg');
        return;
    }

    if (userName.toLowerCase() == "ramteja") {
        userName = "itsram1752@gmail.com";
    }

    setValue('UserName', "");
    setValue('Password', "");

    auth.signInWithEmailAndPassword(userName, password)
        .then((userCredential) => {
            // Login successful
            let string = getFormattedDate() + " " + formatTime12Hour();
            setItemLS('LoginStatus', string);
            startUp();
        })
        .catch((error) => {
            console.error(error.message);
            errorMsg.textContent = "Invalid Credentials";
            show('errorMsg');
        });
}

function logout() {
    auth.signOut().then(() => {
        removeItemLS('LoginStatus');
        startUp();
    });
    closeMenu();
}

function startUp() {
    auth.onAuthStateChanged((user) => {
        if (user) {
            let loginTime = getItemLS("LoginStatus");
            let currentTime = getFormattedDate() + " " + formatTime12Hour();
            let loginStatus;

            if (loginTime) {
                let difference = getHoursDifference(loginTime, currentTime);
                loginStatus = (difference <= 6) ? 1 : 0;
            } else {
                loginStatus = 0;
            }

            if (loginStatus === 1) {
                close('loginScreen');
                InitialLoadDatabase();
                logged = 1;
            } else {
                removeItemLS('LoginStatus');
                auth.signOut();
                open('loginScreen');
                logged = 0;
            }
        } else {
            open('loginScreen');
            logged = 0;
        }
    });
}


function getHoursDifference(dateStr1, dateStr2) {
    // Function to parse "DD/MM/YYYY hh:mm AM/PM"
    function parseDate(dateStr) {
        const [datePart, timePart, meridian] = dateStr.split(" ");
        const [day, month, year] = datePart.split("/").map(Number);
        let [hours, minutes] = timePart.split(":").map(Number);

        // Convert 12-hour to 24-hour format
        if (meridian === "PM" && hours < 12) hours += 12;
        if (meridian === "AM" && hours === 12) hours = 0;

        return new Date(year, month - 1, day, hours, minutes);
    }

    const date1 = parseDate(dateStr1);
    const date2 = parseDate(dateStr2);

    // Difference in milliseconds → convert to hours
    const diffMs = Math.abs(date2 - date1);
    return diffMs / (1000 * 60 * 60);
}

function menuNavigation(ref) {
    let value = ref.value;
    closeMenu();
    if (value === 1) {

    } else if (value === 2) {
        open('AVL_areas_Screen');
        firebase.database().ref("AVL_Areas").once("value", function (snapshot) {
            const data = snapshot.val();
            if (data == "ALL") {
                selectedAVLAreas = areas;
                getId('SelectAllCheckBox').checked = true;
            } else {
                getId('SelectAllCheckBox').checked = false;
                if (data != "") {
                    if (data.includes(",")) {
                        selectedAVLAreas = data.split(",");
                    } else {
                        selectedAVLAreas.push(data);
                    }
                }
            }
        }).then(() => {
            fillAvailableAreas(areas);
        });
    }
}

function selectAllAreas() {
    if (getId('SelectAllCheckBox').checked) {
        getId('SelectAllCheckBox').checked = false;
        selectedAVLAreas = [];
        fillAvailableAreas(areas);
    } else {
        getId('SelectAllCheckBox').checked = true;
        selectedAVLAreas = areas;
        fillAvailableAreas(areas);
    }

}

function selectArea(ref) {
    if (ref.children[0].checked == true) {
        ref.children[0].checked = false;
        selectedAVLAreas.splice(selectedAVLAreas.indexOf(ref.children[1].innerHTML), 1);
    } else {
        ref.children[0].checked = true;
        selectedAVLAreas.push(ref.children[1].innerHTML);
    }
}

function updateAvailableAreas() {
    let areEqual = areas.length === selectedAVLAreas.length &&
        areas.every(val => selectedAVLAreas.includes(val));

    let selectedAVLAreasString = selectedAVLAreas.toString();

    if (areEqual) {
        firebase.database().ref("AVL_Areas").set("ALL");
    } else {
        firebase.database().ref("AVL_Areas").set(selectedAVLAreasString);
    }

    setValue('searchBarAvlAreas', "");
    close('AVL_areas_Screen');
}

function fillAvailableAreas(array) {
    getId('areasList').innerHTML = "";
    array.forEach(element => {
        let li = createElement("li");
        let input = createElement("input");
        let span = createElement("span");

        input.setAttribute("type", "checkbox");
        span.innerHTML = element;

        li.setAttribute("onclick", "selectArea(this)");

        if (selectedAVLAreas.includes(element)) {
            input.checked = true;
        }

        li.appendChild(input);
        li.appendChild(span);

        getId('areasList').appendChild(li);
    });
}

function showAreasSuggessions(ref) {
    let filteredAreas = areas.filter(area =>
        area.toLowerCase().startsWith(ref.value.toLowerCase())
    );

    getId('areasList').innerHTML = "";
    fillAvailableAreas(filteredAreas);
}

function openMenu() {
    open('menuScreen');
}

function closeMenu() {
    close('menuScreen');
}

startUp();
