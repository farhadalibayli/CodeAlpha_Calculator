import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { 
  Calculator as CalcIcon, 
  Delete, 
  History, 
  X,
  Sparkles,
  Trash2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export function Calculator() {
  const [display, setDisplay] = useState("0");
  const [previousValue, setPreviousValue] = useState(null);
  const [operation, setOperation] = useState(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [activeButton, setActiveButton] = useState(null);

  const inputDigit = (digit) => {
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === "0" ? digit : display + digit);
    }
  };

  const inputDecimal = () => {
    if (waitingForOperand) {
      setDisplay("0.");
      setWaitingForOperand(false);
    } else if (display.indexOf(".") === -1) {
      setDisplay(display + ".");
    }
  };

  const clear = () => {
    setDisplay("0");
    setPreviousValue(null);
    setOperation(null);
    setWaitingForOperand(false);
  };

  const backspace = () => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay("0");
    }
  };

  const performOperation = (nextOperation) => {
    const inputValue = parseFloat(display);

    if (previousValue === null) {
      setPreviousValue(String(inputValue));
    } else if (operation) {
      const currentValue = previousValue || "0";
      const newValue = calculate(parseFloat(currentValue), inputValue, operation);

      setDisplay(String(newValue));
      setPreviousValue(String(newValue));
    }

    setWaitingForOperand(true);
    setOperation(nextOperation);
  };

  const calculate = (firstValue, secondValue, op) => {
    switch (op) {
      case "+": return firstValue + secondValue;
      case "-": return firstValue - secondValue;
      case "×": return firstValue * secondValue;
      case "÷": return firstValue / secondValue;
      default: return secondValue;
    }
  };

  const handleEquals = () => {
    const inputValue = parseFloat(display);

    if (previousValue !== null && operation) {
      const currentValue = parseFloat(previousValue);
      const newValue = calculate(currentValue, inputValue, operation);

      const expression = `${currentValue} ${operation} ${inputValue}`;
      const result = String(newValue);
      setHistory(prev => [...prev, { expression, result }].slice(-10));

      setDisplay(result);
      setPreviousValue(null);
      setOperation(null);
      setWaitingForOperand(true);
    }
  };

  const handlePercentage = () => {
    const value = parseFloat(display);
    setDisplay(String(value / 100));
  };

  const toggleSign = () => {
    const value = parseFloat(display);
    setDisplay(String(value * -1));
  };

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (event) => {
      const { key } = event;

      if (key >= "0" && key <= "9") {
        event.preventDefault();
        inputDigit(key);
        setActiveButton(key);
        setTimeout(() => setActiveButton(null), 150);
      } else if (key === ".") {
        event.preventDefault();
        inputDecimal();
        setActiveButton(".");
        setTimeout(() => setActiveButton(null), 150);
      } else if (key === "+") {
        event.preventDefault();
        performOperation(key);
        setActiveButton("+");
        setTimeout(() => setActiveButton(null), 150);
      } else if (key === "-") {
        event.preventDefault();
        performOperation(key);
        setActiveButton("-");
        setTimeout(() => setActiveButton(null), 150);
      } else if (key === "*") {
        event.preventDefault();
        performOperation("×");
        setActiveButton("×");
        setTimeout(() => setActiveButton(null), 150);
      } else if (key === "/") {
        event.preventDefault();
        performOperation("÷");
        setActiveButton("÷");
        setTimeout(() => setActiveButton(null), 150);
      } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        handleEquals();
        setActiveButton("=");
        setTimeout(() => setActiveButton(null), 150);
      } else if (key === "Escape") {
        event.preventDefault();
        clear();
        setActiveButton("AC");
        setTimeout(() => setActiveButton(null), 150);
      } else if (key === "Backspace") {
        event.preventDefault();
        backspace();
        setActiveButton("backspace");
        setTimeout(() => setActiveButton(null), 150);
      } else if (key === "%") {
        event.preventDefault();
        handlePercentage();
        setActiveButton("%");
        setTimeout(() => setActiveButton(null), 150);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [display, previousValue, operation, waitingForOperand]);

  const CalcButton = ({ children, onClick, className = "", variant = "number", id = "" }) => {
    const isActive = activeButton === id;

    const baseClass = "h-20 text-2xl relative overflow-hidden transition-all duration-200";

    const variantClasses = {
      number: "bg-white/10 hover:bg-white/20 text-white border-white/20 backdrop-blur-sm shadow-lg hover:shadow-xl hover:shadow-white/10",
      operator: "bg-gradient-to-br from-purple-500 to-fuchsia-500 hover:from-purple-400 hover:to-fuchsia-400 text-white border-purple-400/50 shadow-lg shadow-purple-500/50 hover:shadow-purple-500/70",
      special: "bg-gradient-to-br from-cyan-500/80 to-blue-500/80 hover:from-cyan-400 hover:to-blue-400 text-white border-cyan-400/50 shadow-lg shadow-cyan-500/30",
      equals: "bg-gradient-to-br from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white border-pink-400/50 shadow-lg shadow-pink-500/50 hover:shadow-pink-500/70"
    };

    return (
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        animate={isActive ? { scale: [1, 0.95, 1] } : {}}
        transition={{ duration: 0.15 }}
        className="h-full"
      >
        <Button
          onClick={onClick}
          className={`${baseClass} ${variantClasses[variant]} ${className} w-full h-full`}
          variant="outline"
        >
          {children}
          {isActive && (
            <motion.div
              className="absolute inset-0 bg-white/30 rounded-lg"
              initial={{ scale: 0, opacity: 1 }}
              animate={{ scale: 2, opacity: 0 }}
              transition={{ duration: 0.5 }}
            />
          )}
        </Button>
      </motion.div>
    );
  };

  return (
    <div className="w-full max-w-2xl">
      {/* Main Calculator */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative"
      >
        <Card className="bg-white/5 backdrop-blur-xl border-white/10 shadow-2xl p-8 rounded-3xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-2 rounded-xl shadow-lg shadow-purple-500/30">
                <CalcIcon className="w-5 h-5 text-white" />
              </div>
              <span className="text-white/90">Calculator Pro</span>
            </div>
            <div className="flex gap-2">
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Button
                  onClick={() => setShowHistory(!showHistory)}
                  className="bg-white/10 hover:bg-white/20 text-white border-white/20 h-10 w-10 p-0 backdrop-blur-sm shadow-lg"
                  variant="outline"
                >
                  <History className="w-5 h-5" />
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Button
                  onClick={() => setHistory([])}
                  className="bg-white/10 hover:bg-white/20 text-white border-white/20 h-10 w-10 p-0 backdrop-blur-sm shadow-lg"
                  variant="outline"
                >
                  <Trash2 className="w-5 h-5" />
                </Button>
              </motion.div>
            </div>
          </div>

          {/* Display */}
          <motion.div
            className="bg-gradient-to-br from-slate-900/80 to-purple-900/40 backdrop-blur-md rounded-2xl p-6 mb-6 border-2 border-purple-500/30 shadow-2xl relative overflow-hidden"
            whileHover={{ scale: 1.01, borderColor: "rgba(168, 85, 247, 0.5)" }}
            transition={{ duration: 0.2 }}
          >
            {/* Animated glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-cyan-500/10 animate-pulse" />
            
            <div className="text-right relative z-10">
              <AnimatePresence mode="wait">
                {operation && previousValue && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="text-purple-300/80 text-sm mb-2 flex items-center justify-end gap-2"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>{previousValue} {operation}</span>
                  </motion.div>
                )}
              </AnimatePresence>
              <motion.div
                key={display}
                initial={{ scale: 0.95, opacity: 0.5 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-white text-5xl break-all min-h-[3rem] flex items-center justify-end"
                style={{
                  textShadow: "0 0 20px rgba(168,85,247,0.6), 0 0 40px rgba(236,72,153,0.4), 0 4px 8px rgba(0,0,0,0.3)"
                }}
              >
                {display.length > 10 ? parseFloat(display).toExponential(2) : display}
              </motion.div>
            </div>
            
            {/* Corner accent lights */}
            <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/20 rounded-full blur-2xl" />
            <div className="absolute bottom-0 left-0 w-20 h-20 bg-pink-500/20 rounded-full blur-2xl" />
          </motion.div>

          {/* Main Button Grid */}
          <div className="grid grid-cols-4 gap-4">
            {/* Row 1 */}
            <CalcButton onClick={clear} variant="special" id="AC">
              AC
            </CalcButton>
            <CalcButton onClick={backspace} variant="special" id="backspace">
              <Delete className="w-6 h-6" />
            </CalcButton>
            <CalcButton onClick={handlePercentage} variant="special" id="%">
              %
            </CalcButton>
            <CalcButton onClick={() => performOperation("÷")} variant="operator" id="÷">
              ÷
            </CalcButton>

            {/* Row 2 */}
            <CalcButton onClick={() => inputDigit("7")} id="7">
              7
            </CalcButton>
            <CalcButton onClick={() => inputDigit("8")} id="8">
              8
            </CalcButton>
            <CalcButton onClick={() => inputDigit("9")} id="9">
              9
            </CalcButton>
            <CalcButton onClick={() => performOperation("×")} variant="operator" id="×">
              ×
            </CalcButton>

            {/* Row 3 */}
            <CalcButton onClick={() => inputDigit("4")} id="4">
              4
            </CalcButton>
            <CalcButton onClick={() => inputDigit("5")} id="5">
              5
            </CalcButton>
            <CalcButton onClick={() => inputDigit("6")} id="6">
              6
            </CalcButton>
            <CalcButton onClick={() => performOperation("-")} variant="operator" id="-">
              −
            </CalcButton>

            {/* Row 4 */}
            <CalcButton onClick={() => inputDigit("1")} id="1">
              1
            </CalcButton>
            <CalcButton onClick={() => inputDigit("2")} id="2">
              2
            </CalcButton>
            <CalcButton onClick={() => inputDigit("3")} id="3">
              3
            </CalcButton>
            <CalcButton onClick={() => performOperation("+")} variant="operator" id="+">
              +
            </CalcButton>

            {/* Row 5 */}
            <CalcButton onClick={toggleSign} id="+/-" className="col-span-1">
              +/−
            </CalcButton>
            <CalcButton onClick={() => inputDigit("0")} className="col-span-1" id="0">
              0
            </CalcButton>
            <CalcButton onClick={inputDecimal} id=".">
              .
            </CalcButton>
            <CalcButton onClick={handleEquals} variant="equals" id="=" className="row-span-1">
              =
            </CalcButton>
          </div>
        </Card>

        {/* History Modal Overlay */}
        <AnimatePresence>
          {showHistory && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowHistory(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              />
              
              {/* History Modal */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ type: "spring", duration: 0.5 }}
                className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-lg max-h-[80vh] z-50"
              >
                <Card className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-2xl border-2 border-purple-500/30 shadow-2xl p-6 rounded-3xl h-full flex flex-col">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="bg-gradient-to-br from-cyan-500 to-blue-500 p-3 rounded-xl shadow-lg shadow-cyan-500/30">
                        <History className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h2 className="text-white text-xl">Calculation History</h2>
                        <p className="text-white/60 text-sm">Click any item to use the result</p>
                      </div>
                    </div>
                    <motion.div whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.9 }}>
                      <Button
                        onClick={() => setShowHistory(false)}
                        className="bg-white/10 hover:bg-white/20 text-white border-white/20 h-10 w-10 p-0"
                        variant="outline"
                      >
                        <X className="w-5 h-5" />
                      </Button>
                    </motion.div>
                  </div>

                  {/* Scrollable History List */}
                  <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                    {history.length === 0 ? (
                      <div className="text-white/40 text-center py-16">
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", duration: 0.6 }}
                        >
                          <History className="w-16 h-16 mx-auto mb-4 opacity-30" />
                          <p className="text-lg">No calculations yet</p>
                          <p className="text-sm mt-2">Start calculating to see your history</p>
                        </motion.div>
                      </div>
                    ) : (
                      history.slice().reverse().map((item, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          whileHover={{ scale: 1.03, x: 8 }}
                          whileTap={{ scale: 0.98 }}
                          className="bg-gradient-to-br from-white/10 to-white/5 hover:from-purple-500/20 hover:to-pink-500/20 rounded-2xl p-5 cursor-pointer border border-white/10 hover:border-purple-500/40 transition-all shadow-lg backdrop-blur-sm group"
                          onClick={() => {
                            setDisplay(item.result);
                            setShowHistory(false);
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="text-white/70 text-sm mb-2 flex items-center gap-2">
                                <Sparkles className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                {item.expression}
                              </div>
                              <div className="text-white text-2xl">= {item.result}</div>
                            </div>
                            <motion.div
                              className="text-purple-400 opacity-0 group-hover:opacity-100"
                              initial={{ x: -10 }}
                              whileHover={{ x: 0 }}
                            >
                              →
                            </motion.div>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>
                </Card>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}