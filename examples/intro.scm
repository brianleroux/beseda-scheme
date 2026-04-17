; Beseda Scheme bootstrap demo

(begin
  (define (square n)
    (* n n))

  (define (sum-of-squares a b)
    (+ (square a) (square b)))

  (define make-adder
    (lambda (n)
      (lambda (x)
        (+ x n))))

  (define add10 (make-adder 10))

  (list
    (sum-of-squares 3 4)
    (add10 7)
    (if (> 10 2) 'yes 'no)
    (car '(scheme is fun))
    (cdr '(scheme is fun))))
